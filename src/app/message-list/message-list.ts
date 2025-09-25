import { ChangeDetectionStrategy, Component, effect, ElementRef, input, viewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Message, User } from '../../core/models/message.model';

@Component({
  selector: 'app-message-list',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './message-list.html',
  styleUrl: './message-list.sass',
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
