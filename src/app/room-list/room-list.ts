import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { User } from '../../core/models/message.model';

@Component({
  selector: 'app-room-list',
  standalone: true,
  templateUrl: './room-list.html',
  styleUrl: './room-list.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RoomListComponent {
  rooms = input.required<string[]>();
  users = input.required<User[]>();
  currentRoom = input<string | null>(null);
  roomSelected = output<string>();
}
