import { Component, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewChecked, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { ChatService, ChatMessage, Conversation, ChatServiceConfig, CHAT_SERVICE_CONFIG } from '../../services/chat.service';
import { ChatMessageComponent } from '../chat-message/chat-message.component';
import { ConversationSidebarComponent } from '../conversation-sidebar/conversation-sidebar.component';
import { RightFlyoutComponent } from '../right-flyout/right-flyout.component';
import { ModalService } from '../../services/modal.service';

@Component({
    selector: 'app-agent-orchestrator',
    templateUrl: './agent-orchestrator.component.html',
    styleUrls: ['./agent-orchestrator.component.scss'],
    imports: [
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatInputModule,
        MatFormFieldModule,
        MatIconModule,
        MatCheckboxModule,
        MatDialogModule,
        MatTooltipModule,
        FormsModule,
        HttpClientModule,
        ChatMessageComponent,
        ConversationSidebarComponent,
        RightFlyoutComponent
    ],
    providers: [
        {
            provide: CHAT_SERVICE_CONFIG,
            useFactory: (route: ActivatedRoute) => {
                const routeData = route.snapshot.data;
                return {
                    baseUrl: routeData['apiBaseUrl'] || 'http://ai01.fis-asp.de:10031/api/langchain-agent',
                    agentType: routeData['agentType'] || 'langchain-agent'
                };
            },
            deps: [ActivatedRoute]
        },
        ChatService
    ]
})
export class AgentOrchestratorComponent implements OnInit, OnDestroy, AfterViewChecked {
    chatHistory: ChatMessage[] = [];
    welcomeMessage: ChatMessage | null = null;
    currentQuestion: string = '';
    isLoading: boolean = false;
    availableTools: string[] = [];
    allowedTools: string[] = [];
    allowToolControl: boolean = true;
    public modalService: ModalService = inject(ModalService);
    
    @ViewChild('chatContainer', { static: false }) private chatContainer!: ElementRef;
    private shouldScrollToBottom = false;
    private subscriptions: Subscription[] = [];

    constructor(
        private chatService: ChatService,
        private route: ActivatedRoute
    ) {}

    ngOnInit(): void {
        // Read allowToolControl from route data
        this.allowToolControl = this.route.snapshot.data['allowToolControl'] ?? true;
        
        // Subscribe to chat history changes
        const chatHistorySubscription = this.chatService.chatHistory$.subscribe(
            (history) => {
                const previousLength = this.chatHistory.length;
                this.chatHistory = history;
                // Trigger scroll if new messages were added
                if (history.length > previousLength) {
                    this.shouldScrollToBottom = true;
                }
            }
        );
        
        // Subscribe to welcome message changes
        const welcomeSubscription = this.chatService.welcomeMessage$.subscribe(
            (welcome) => {
                this.welcomeMessage = welcome;
            }
        );
        
        // Subscribe to loading state changes
        const loadingSubscription = this.chatService.isLoading$.subscribe(
            (loading) => {
                this.isLoading = loading;
                // Scroll when loading starts (user message was added)
                if (loading) {
                    this.shouldScrollToBottom = true;
                }
            }
        );
        
        // Subscribe to available tools changes
        const availableToolsSubscription = this.chatService.availableTools$.subscribe(
            (tools) => {
                this.availableTools = tools;
            }
        );
        
        // Subscribe to allowed tools changes
        const allowedToolsSubscription = this.chatService.allowedTools$.subscribe(
            (tools) => {
                this.allowedTools = tools;
            }
        );
        
        this.subscriptions.push(chatHistorySubscription, welcomeSubscription, loadingSubscription, availableToolsSubscription, allowedToolsSubscription);
    }

    ngOnDestroy(): void {
        this.subscriptions.forEach(sub => sub.unsubscribe());
    }

    async sendMessage(): Promise<void> {
        if (!this.currentQuestion.trim()) return;
        
        const question = this.currentQuestion;
        this.currentQuestion = '';
        
        await this.chatService.sendMessage(question);
    }
    
    ngAfterViewChecked(): void {
        if (this.shouldScrollToBottom) {
            this.scrollToBottom();
            this.shouldScrollToBottom = false;
        }
    }
    
    private scrollToBottom(): void {
        try {
            if (this.chatContainer) {
                const element = this.chatContainer.nativeElement;
                element.scrollTo({
                    top: element.scrollHeight,
                    behavior: 'smooth'
                });
            }
        } catch (err) {
            console.error('Error scrolling to bottom:', err);
        }
    }


    startNewConversation(): void {
        this.chatService.createNewConversation();
    }
    
    get isCurrentConversationEmpty(): boolean {
        return this.chatHistory.length === 0;
    }
    
    openToolSettingsModal(): void {
        this.modalService.openModal('tool-settings-modal');
    }
    
    onToolSelectionChange(toolName: string, isSelected: boolean): void {
        let updatedAllowedTools = [...this.allowedTools];
        
        if (isSelected && !updatedAllowedTools.includes(toolName)) {
            updatedAllowedTools.push(toolName);
        } else if (!isSelected && updatedAllowedTools.includes(toolName)) {
            updatedAllowedTools = updatedAllowedTools.filter(tool => tool !== toolName);
        }
        
        this.chatService.updateAllowedTools(updatedAllowedTools);
    }
    
    isToolSelected(toolName: string): boolean {
        return this.allowedTools.includes(toolName);
    }
}
