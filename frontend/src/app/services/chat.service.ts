import { Injectable, InjectionToken, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, firstValueFrom } from 'rxjs';

export interface ChatMessage {
  type: 'user' | 'agent' | 'welcome';
  message: string;
  timestamp: Date;
  usageMetadata?: UsageMetadata;
  thinkContent?: string;
  mainContent?: string;
  allowedTools?: string[];
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

export interface UsageMetadata {
  input_tokens: number;
  output_tokens: number;
  total_tokens: number;
  iterations_count: number;
  ttft: number;
  tool_calls: any[];
}

export interface PendingRequest {
  conversationId: string;
  requestId: string;
  userMessage: ChatMessage;
}

export interface QueryRequest {
  question: string;
  chat_history: Array<{role: string, content: string}>;
  allowed_tools?: string[];
}

export interface ChatHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

export interface QueryResponse {
  answer: string;
  usage_metadata: UsageMetadata;
  allowed_tools?: string[];
}

export interface WelcomeResponse {
  welcome_message: string;
  agent_description: string;
  available_tools: ToolInfo[];
}

export interface ToolInfo {
  name: string;
  description: string;
  parameters: any;
}

export interface ChatServiceConfig {
  baseUrl: string;
  agentType: string;
}

export const CHAT_SERVICE_CONFIG = new InjectionToken<ChatServiceConfig>('ChatServiceConfig');

@Injectable()
export class ChatService {
  private readonly baseUrl: string;
  private readonly agentType: string;
  
  private conversationsSubject = new BehaviorSubject<Conversation[]>([]);
  public conversations$ = this.conversationsSubject.asObservable();
  
  private activeConversationIdSubject = new BehaviorSubject<string | null>(null);
  public activeConversationId$ = this.activeConversationIdSubject.asObservable();
  
  private chatHistorySubject = new BehaviorSubject<ChatMessage[]>([]);
  public chatHistory$ = this.chatHistorySubject.asObservable();
  
  private welcomeMessageSubject = new BehaviorSubject<ChatMessage | null>(null);
  public welcomeMessage$ = this.welcomeMessageSubject.asObservable();
  
  private isLoadingSubject = new BehaviorSubject<boolean>(false);
  public isLoading$ = this.isLoadingSubject.asObservable();
  
  private availableToolsSubject = new BehaviorSubject<string[]>([]);
  public availableTools$ = this.availableToolsSubject.asObservable();
  
  private allowedToolsSubject = new BehaviorSubject<string[]>([]);
  public allowedTools$ = this.allowedToolsSubject.asObservable();
  
  private pendingRequests = new Map<string, PendingRequest>();

  constructor(private http: HttpClient, @Inject(CHAT_SERVICE_CONFIG) private config: ChatServiceConfig) {
    this.baseUrl = config.baseUrl;
    this.agentType = config.agentType;
    this.initializeChat();
    this.createNewConversation();
  }

  private async initializeChat(): Promise<void> {
    try {
      const welcomeResponse = await this.fetchWelcomeResponse();
      const welcomeMessage = this.formatWelcomeMessage(welcomeResponse);
      
      // Extract and store available tools
      const availableTools = welcomeResponse.available_tools?.map(tool => tool.name) || [];
      this.availableToolsSubject.next(availableTools);
      
      // Initialize allowed tools from localStorage or set all as allowed
      const storageKey = `allowedTools_${this.agentType}`;
      const storedAllowedTools = localStorage.getItem(storageKey);
      if (storedAllowedTools) {
        const parsedAllowedTools = JSON.parse(storedAllowedTools);
        // Filter to only include tools that are still available
        const validAllowedTools = parsedAllowedTools.filter((tool: string) => availableTools.includes(tool));
        this.allowedToolsSubject.next(validAllowedTools);
      } else {
        // Default: all tools are allowed
        this.allowedToolsSubject.next([...availableTools]);
      }
      
      const welcomeMessageObj: ChatMessage = {
        type: 'welcome',
        message: welcomeMessage,
        timestamp: new Date()
      };
      this.welcomeMessageSubject.next(welcomeMessageObj);
      // Initialize empty chat history
      this.chatHistorySubject.next([]);
    } catch (error) {
      console.error('Failed to load welcome message:', error);
      // Fallback welcome message
      const fallbackMessage: ChatMessage = {
        type: 'welcome',
        message: 'Welcome to the Agent Orchestrator! This chatbot can query SAP data and provide intelligent responses.',
        timestamp: new Date()
      };
      this.welcomeMessageSubject.next(fallbackMessage);
      this.chatHistorySubject.next([]);
    }
  }

  private async fetchWelcomeResponse(): Promise<WelcomeResponse> {
    return await firstValueFrom(
      this.http.get<WelcomeResponse>(`${this.baseUrl}/welcome`)
    );
  }

  private formatWelcomeMessage(welcomeData: WelcomeResponse): string {
    let formattedMessage = `${welcomeData.welcome_message}<br><br>${welcomeData.agent_description}`;
    
    if (welcomeData.available_tools && welcomeData.available_tools.length > 0) {
      formattedMessage += '<br><br><strong>Verfügbare Tools:</strong><br><br>';
      
      welcomeData.available_tools.forEach(tool => {
        formattedMessage += `<strong>${tool.name}</strong>: ${tool.description}<br><br>`;
      });
    }
    
    return formattedMessage;
  }

  async sendMessage(question: string): Promise<void> {
    if (!question.trim()) return;

    const activeConversationId = this.activeConversationIdSubject.value;
    if (!activeConversationId) return;

    this.isLoadingSubject.next(true);
    
    const currentConversation = this.getConversationById(activeConversationId);
    if (!currentConversation) return;
    
    const currentHistory = currentConversation.messages;
    
    // Add user message to chat history
    const userMessage: ChatMessage = {
      type: 'user',
      message: question,
      timestamp: new Date()
    };
    
    const updatedHistory = [...currentHistory, userMessage];
    this.updateConversationMessages(activeConversationId, updatedHistory);
    
    // Generate unique request ID and store pending request
    const requestId = this.generateRequestId();
    this.pendingRequests.set(requestId, {
      conversationId: activeConversationId,
      requestId,
      userMessage
    });

    try {
      // Prepare chat history for API - let HttpClient handle JSON serialization
      const chatHistoryForApi: ChatHistoryItem[] = currentHistory
        .map((msg: ChatMessage) => ({
          role: msg.type === 'user' ? 'user' as const : 'assistant' as const,
          content: msg.message
        }));

      const allowedTools = this.allowedToolsSubject.value;
      const payload: QueryRequest = {
        question: question,
        chat_history: chatHistoryForApi,
        ...(allowedTools.length > 0 && { allowed_tools: allowedTools })
      };

      const response = await firstValueFrom(
        this.http.post<QueryResponse>(`${this.baseUrl}/query`, payload)
      );

      // Check if request is still valid (conversation exists and request is pending)
      const pendingRequest = this.pendingRequests.get(requestId);
      if (!pendingRequest || !this.conversationExists(pendingRequest.conversationId)) {
        return; // Request is stale, ignore response
      }

      // Parse think content from agent response
      const parsedContent = this.parseThinkContent(response.answer);
      
      // Add agent response to the correct conversation
      const agentMessage: ChatMessage = {
        type: 'agent',
        message: response.answer,
        timestamp: new Date(),
        usageMetadata: response.usage_metadata,
        thinkContent: parsedContent.thinkContent,
        mainContent: parsedContent.mainContent,
        allowedTools: response.allowed_tools
      };

      this.addResponseToConversation(pendingRequest.conversationId, agentMessage);

    } catch (error) {
      console.error('Failed to send message:', error);
      
      // Check if request is still valid before adding error
      const pendingRequest = this.pendingRequests.get(requestId);
      if (pendingRequest && this.conversationExists(pendingRequest.conversationId)) {
        const errorMessage: ChatMessage = {
          type: 'agent',
          message: 'Sorry, I encountered an error while processing your request. Please try again.',
          timestamp: new Date()
        };
        
        this.addResponseToConversation(pendingRequest.conversationId, errorMessage);
      }
    } finally {
      // Clean up pending request
      this.pendingRequests.delete(requestId);
      this.isLoadingSubject.next(false);
    }
  }

  createNewConversation(): string {
    const newConversation: Conversation = {
      id: this.generateConversationId(),
      title: 'New Conversation',
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const conversations = this.conversationsSubject.value;
    const updatedConversations = [...conversations, newConversation];
    this.conversationsSubject.next(updatedConversations);
    
    this.switchToConversation(newConversation.id);
    return newConversation.id;
  }
  
  switchToConversation(conversationId: string): void {
    const conversations = this.conversationsSubject.value;
    const conversation = conversations.find(c => c.id === conversationId);
    
    if (conversation) {
      this.activeConversationIdSubject.next(conversationId);
      this.chatHistorySubject.next([...conversation.messages]);
    }
  }
  
  deleteConversation(conversationId: string): void {
    const conversations = this.conversationsSubject.value;
    const updatedConversations = conversations.filter(c => c.id !== conversationId);
    this.conversationsSubject.next(updatedConversations);
    
    // If we deleted the active conversation, switch to another or create new
    if (this.activeConversationIdSubject.value === conversationId) {
      if (updatedConversations.length > 0) {
        this.switchToConversation(updatedConversations[0].id);
      } else {
        this.createNewConversation();
      }
    }
  }
  
  private generateConversationId(): string {
    return 'conv_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }
  
  private updateActiveConversation(messages: ChatMessage[]): void {
    const activeId = this.activeConversationIdSubject.value;
    if (!activeId) return;
    
    const conversations = this.conversationsSubject.value;
    const updatedConversations = conversations.map(conv => {
      if (conv.id === activeId) {
        // Update title with first user message if it's still 'New Conversation'
        let title = conv.title;
        if (title === 'New Conversation') {
          const firstUserMessage = messages.find(m => m.type === 'user');
          if (firstUserMessage) {
            title = firstUserMessage.message.substring(0, 50) + (firstUserMessage.message.length > 50 ? '...' : '');
          }
        }
        
        return {
          ...conv,
          title,
          messages: [...messages],
          updatedAt: new Date()
        };
      }
      return conv;
    });
    
    this.conversationsSubject.next(updatedConversations);
  }

  getWelcomeMessage(): ChatMessage | null {
    return this.welcomeMessageSubject.value;
  }

  getChatHistory(): ChatMessage[] {
    return this.chatHistorySubject.value;
  }

  private parseThinkContent(content: string): { thinkContent: string | undefined, mainContent: string } {
    const thinkRegex = /<think>([\s\S]*?)<\/think>/;
    const match = content.match(thinkRegex);
    
    if (match) {
      const thinkContent = match[1].trim();
      const mainContent = content.replace(thinkRegex, '').trim();
      return { thinkContent, mainContent };
    }
    
    return { thinkContent: undefined, mainContent: content };
  }
  
  private generateRequestId(): string {
    return 'req_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }
  
  private getConversationById(conversationId: string): Conversation | undefined {
    const conversations = this.conversationsSubject.value;
    return conversations.find(c => c.id === conversationId);
  }
  
  private conversationExists(conversationId: string): boolean {
    return this.getConversationById(conversationId) !== undefined;
  }
  
  private updateConversationMessages(conversationId: string, messages: ChatMessage[]): void {
    const conversations = this.conversationsSubject.value;
    const updatedConversations = conversations.map(conv => {
      if (conv.id === conversationId) {
        // Update title with first user message if it's still 'New Conversation'
        let title = conv.title;
        if (title === 'New Conversation') {
          const firstUserMessage = messages.find(m => m.type === 'user');
          if (firstUserMessage) {
            title = firstUserMessage.message.substring(0, 50) + (firstUserMessage.message.length > 50 ? '...' : '');
          }
        }
        
        return {
          ...conv,
          title,
          messages: [...messages],
          updatedAt: new Date()
        };
      }
      return conv;
    });
    
    this.conversationsSubject.next(updatedConversations);
    
    // Update chat history if this is the active conversation
    if (this.activeConversationIdSubject.value === conversationId) {
      this.chatHistorySubject.next([...messages]);
    }
  }
  
  private addResponseToConversation(conversationId: string, agentMessage: ChatMessage): void {
    const conversation = this.getConversationById(conversationId);
    if (!conversation) return;
    
    const updatedMessages = [...conversation.messages, agentMessage];
    this.updateConversationMessages(conversationId, updatedMessages);
  }
  
  // Tool management methods
  getAvailableTools(): string[] {
    return this.availableToolsSubject.value;
  }
  
  getAllowedTools(): string[] {
    return this.allowedToolsSubject.value;
  }
  
  updateAllowedTools(allowedTools: string[]): void {
    this.allowedToolsSubject.next([...allowedTools]);
    // Persist to localStorage with agent-specific key
    const storageKey = `allowedTools_${this.agentType}`;
    localStorage.setItem(storageKey, JSON.stringify(allowedTools));
  }
  
  isToolAllowed(toolName: string): boolean {
    return this.allowedToolsSubject.value.includes(toolName);
  }
}
