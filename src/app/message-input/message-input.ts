import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-message-input',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <form class="input-form" [formGroup]="messageForm" (ngSubmit)="sendMessage()">
      <input
        type="text"
        class="message-input"
        placeholder="Type a message..."
        formControlName="message"
        autocomplete="off"
      />
      <button type="submit" class="send-button" [disabled]="messageForm.invalid">
        Send
      </button>
    </form>
  `,
  styles: [`
    :host
      display: block
      padding: 1.5rem
      background-color: var(--bg-secondary)
      border-top: 1px solid var(--border-color)

    .input-form
      display: flex
      gap: 1rem

    .message-input
      flex-grow: 1
      padding: 0.75rem 1.25rem
      border: 1px solid var(--border-color)
      border-radius: 25px
      background-color: var(--bg-primary)
      color: var(--text-primary)
      font-size: 1rem
      outline: none
      transition: border-color 0.2s ease

      &:focus
        border-color: var(--accent-primary)

    .send-button
      padding: 0.75rem 1.5rem
      border: none
      border-radius: 25px
      background-color: var(--accent-primary)
      color: var(--text-primary)
      font-size: 1rem
      font-weight: 600
      cursor: pointer
      transition: background-color 0.2s ease

      &:disabled
        background-color: #555
        cursor: not-allowed

      &:not(:disabled):hover
        background-color: #ff6384 // A lighter accent color
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MessageInputComponent {
  messageSent = output<string>();

  private fb = inject(FormBuilder);
  readonly messageForm = this.fb.group({
    message: ['', [Validators.required, Validators.maxLength(500)]],
  });

  sendMessage(): void {
    if (this.messageForm.invalid) return;

    const message = this.messageForm.value.message?.trim() ?? '';
    if (message) {
      this.messageSent.emit(message);
      this.messageForm.reset();
    }
  }
}
