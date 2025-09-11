import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ChatMessage } from '../../services/chat.service';
import { ModalService } from '../../services/modal.service';
import { RightFlyoutComponent } from '../right-flyout/right-flyout.component';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-chat-message',
  templateUrl: './chat-message.component.html',
  styleUrls: ['./chat-message.component.scss'],
  imports: [CommonModule, RightFlyoutComponent, MatButtonModule]
})
export class ChatMessageComponent {
  @Input() message!: ChatMessage;
  @Input() allowToolControl: boolean = true;
  private modalService: ModalService = inject(ModalService);
  private sanitizer: DomSanitizer = inject(DomSanitizer);
  
  selectedToolCall: any = null;
  
  openToolCallModal(index: number): void {
    this.selectedToolCall = this.message.usageMetadata?.tool_calls?.[index];
    this.modalService.openModal('tool-call-modal');
  }
  
  openMetricsModal(): void {
    this.modalService.openModal('metrics-modal');
  }
  
  openAllowedToolsModal(): void {
    this.modalService.openModal('allowed-tools-modal');
  }
  
  get formattedMessage(): SafeHtml {
    const content = this.message.mainContent || this.message.message;
    const htmlContent = this.parseMarkdown(content);
    return this.sanitizer.bypassSecurityTrustHtml(htmlContent);
  }
  
  formatJson(data: any): string {
    try {
      const jsonString = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
      return this.highlightJson(jsonString);
    } catch (error) {
      return typeof data === 'string' ? data : String(data);
    }
  }
  
  private highlightJson(jsonString: string): string {
    return jsonString
      .replace(/(".*?")\s*:/g, '<span class="json-key">$1</span>:')
      .replace(/:\s*(".*?")/g, ': <span class="json-string">$1</span>')
      .replace(/:\s*(true|false)/g, ': <span class="json-boolean">$1</span>')
      .replace(/:\s*(null)/g, ': <span class="json-null">$1</span>')
      .replace(/:\s*(\d+\.?\d*)/g, ': <span class="json-number">$1</span>')
      .replace(/([{}[\]])/g, '<span class="json-bracket">$1</span>');
  }
  
  private parseMarkdown(text: string): string {
    return text
      // Bold: **text** -> <strong>text</strong>
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      // Italic: *text* -> <em>text</em>
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      // Code: `text` -> <code>text</code>
      .replace(/`(.*?)`/g, '<code>$1</code>')
      // Line breaks
      .replace(/\n/g, '<br>');
  }
}
