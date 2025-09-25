import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { User } from '../../core/models/message.model';

@Component({
  selector: 'app-room-list',
  standalone: true,
  template: `
    <div class="panel">
      <h2 class="panel-header">Rooms</h2>
      <ul class="list">
        @for (room of rooms(); track room) {
          <li
            class="list-item"
            [class.active]="room === currentRoom()"
            (click)="roomSelected.emit(room)"
          >
            # {{ room }}
          </li>
        }
      </ul>
    </div>
    <div class="panel users-panel">
      <h2 class="panel-header">Users ({{ users().length }})</h2>
      <ul class="list">
        @for (user of users(); track user.id) {
          <li class="list-item user-item">
            <span class="status-dot"></span>
            {{ user.username }}
          </li>
        }
      </ul>
    </div>
  `,
  styles: [`
    @use 'sass:color'

    .panel
      padding: 1rem
      border-bottom: 1px solid var(--border-color)
      &:last-child
        border-bottom: none
        flex-grow: 1

    .panel-header
      font-size: 1.2rem
      font-weight: 600
      margin-bottom: 1rem
      color: var(--text-primary)
      padding-left: 0.5rem

    .list
      list-style: none
      padding: 0
      margin: 0

    .list-item
      padding: 0.75rem 1rem
      border-radius: 6px
      cursor: pointer
      transition: background-color 0.2s ease, color 0.2s ease
      font-weight: 500
      color: var(--text-secondary)

      &:hover
        background-color: var(--bg-tertiary)
        color: var(--text-primary)

      &.active
        background-color: var(--accent-primary)
        color: var(--text-primary)
        font-weight: 700

    .user-item
      display: flex
      align-items: center
      gap: 0.75rem
      cursor: default
      &:hover
        background-color: transparent

    .status-dot
      width: 10px
      height: 10px
      border-radius: 50%
      background-color: #2ecc71 // Online status green
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RoomListComponent {
  rooms = input.required<string[]>();
  users = input.required<User[]>();
  currentRoom = input<string | null>(null);
  roomSelected = output<string>();
}
