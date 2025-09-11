import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Subscription } from 'rxjs';
import { ChatService, Conversation } from '../../services/chat.service';

@Component({
  selector: 'app-conversation-sidebar',
  templateUrl: './conversation-sidebar.component.html',
  styleUrls: ['./conversation-sidebar.component.scss'],
  imports: [CommonModule, MatButtonModule, MatIconModule, MatTooltipModule]
})
export class ConversationSidebarComponent implements OnInit, OnDestroy {
  private chatService: ChatService = inject(ChatService);
  private subscriptions: Subscription[] = [];
  
  conversations: Conversation[] = [];
  activeConversationId: string | null = null;
  isCollapsed: boolean = true;

  ngOnInit(): void {
    const conversationsSubscription = this.chatService.conversations$.subscribe(
      (conversations) => {
        this.conversations = conversations;
      }
    );
    
    const activeConversationSubscription = this.chatService.activeConversationId$.subscribe(
      (activeId) => {
        this.activeConversationId = activeId;
      }
    );
    
    this.subscriptions.push(conversationsSubscription, activeConversationSubscription);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  toggleSidebar(): void {
    this.isCollapsed = !this.isCollapsed;
  }

  selectConversation(conversationId: string): void {
    this.chatService.switchToConversation(conversationId);
  }

  deleteConversation(conversationId: string, event: Event): void {
    event.stopPropagation();
    this.chatService.deleteConversation(conversationId);
  }

  createNewConversation(): void {
    this.chatService.createNewConversation();
  }
}
