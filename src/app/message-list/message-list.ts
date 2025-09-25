import { ChangeDetectionStrategy, Component, effect, ElementRef, input, viewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Message, User } from '../../core/models/message.model';

@Component({
  selector: 'app-message-list',
  standalone: true,
  imports: [DatePipe],
  template: `
    <ul class="message-list-container" #scrollContainer>
      @for (message of messages(); track $index) {
        <li
          class="message-item"
          [class.own-message]="message.sender.id === currentUser()?.id"
        >
          <div class="message-bubble">
            <header class="message-header">
              <span class="username">{{ message.sender.username }}</span>
              <span class="timestamp">{{ message.timestamp | date: 'shortTime' }}</span>
            </header>
            <p class="message-text">{{ message.text }}</p>
          </div>
        </li>
      }
    </ul>
  `,
  styles: [`
    @use 'sass:color'

    :host
      display: block
      flex-grow: 1
      overflow-y: auto
      padding: 1.5rem

    .message-list-container
      list-style: none
      padding: 0
      margin: 0
      display: flex
      flex-direction: column
      gap: 1rem

    .message-item
      display: flex
      max-width: 70%

    .message-bubble
      padding: 0.75rem 1.25rem
      border-radius: 18px
      background-color: var(--bg-secondary)

    .message-header
      display: flex
      justify-content: space-between
      align-items: center
      margin-bottom: 0.25rem

    .username
      font-weight: 700
      font-size: 0.9rem
      color: var(--accent-primary)

    .timestamp
      font-size: 0.75rem
      color: var(--text-secondary)
      margin-left: 1rem

    .message-text
      margin: 0
      white-space: pre-wrap
      word-wrap: break-word
      color: var(--text-primary)

    // Style for the current user's messages
    .own-message
      align-self: flex-end
      .message-bubble
        background-color: var(--bg-tertiary)
      .username
        color: #3498db // Different color for self
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MessageListComponent {
  messages = input.required<Message[]>();
  currentUser = input<User | null>(null);

  private scrollContainer = viewChild<ElementRef<HTMLUListElement>>('scrollContainer');

  constructor() {
    effect(() => {
      // When messages change, scroll to the bottom
      this.messages(); // Depend on messages signal
      this.scrollToBottom();
    });
  }

  private scrollToBottom(): void {
    const container = this.scrollContainer()?.nativeElement;
    if (container) {
      setTimeout(() => container.scrollTop = container.scrollHeight, 0);
    }
  }
}
