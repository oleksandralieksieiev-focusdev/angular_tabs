import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-message-input',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './message-input.html',
  styleUrl: './message-input.sass',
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
