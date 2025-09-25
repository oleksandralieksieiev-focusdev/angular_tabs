import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { merge } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { RoomListComponent } from '../room-list/room-list';
import { MessageListComponent } from '../message-list/message-list';
import { MessageInputComponent } from '../message-input/message-input';
import { SocketService } from '../../services/socket.service';
import { ChatState } from '../../core/models/state.model';
import { Message, User } from '../../core/models/message.model';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [RoomListComponent, MessageListComponent, MessageInputComponent],
  template: `
    <div class="chat-container">
      <aside class="sidebar">
        <app-room-list
          [rooms]="state().rooms"
          [users]="state().users"
          [currentRoom]="state().currentRoom"
          (roomSelected)="onRoomSelected($event)"
        />
      </aside>
      <main class="chat-area">
        @if (state().currentRoom) {
          <app-message-list [messages]="state().messages" [currentUser]="state().currentUser" />
          <app-message-input (messageSent)="onMessageSent($event)" />
        } @else {
          <div class="welcome-prompt">
            <h2>Welcome to the Chat!</h2>
            <p>Select a room from the sidebar to start chatting.</p>
          </div>
        }
      </main>
    </div>
  `,
  styleUrl: './chat-component.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChatComponent {
  private socketService = inject(SocketService);

  // --- State Signal ---
  readonly state = signal<ChatState>({
    rooms: [],
    users: [],
    messages: [],
    currentRoom: null,
    currentUser: null,
    error: null,
  });

  // --- Selectors (Derived State) ---

  private readonly rooms$ = this.socketService.fromEvent<string[]>('room_list');
  private readonly users$ = this.socketService.fromEvent<User[]>('user_list');
  private readonly messageHistory$ = this.socketService.fromEvent<Message[]>('message_history');
  private readonly newMessages$ = this.socketService.fromEvent<Message>('receive_message');

  // --- Signal Sources from Events ---
  private rooms = toSignal(this.rooms$, { initialValue: [] });
  private users = toSignal(this.users$, { initialValue: [] });
  private messageHistory = toSignal(this.messageHistory$, { initialValue: [] });
  private newMessage = toSignal(this.newMessages$);

  constructor() {
    // Effect to update the state from various signal sources
    effect(() => {
        const rooms = this.rooms();
        const users = this.users();
        const history = this.messageHistory();
        const newMessage = this.newMessage();
        const socketId = this.socketService.connectionId();

        this.state.update(current => ({
          ...current,
          rooms: rooms.length ? rooms : current.rooms,
          users,
          messages: history.length ? history : current.messages,
          currentUser: users.find(u => u.id === socketId) ?? null,
        }));

        if (newMessage) {
            this.state.update(current => ({
                ...current,
                messages: [...current.messages, newMessage]
            }));
        }
    }, { allowSignalWrites: true });

    // Effect to handle room joining logic
    effect((onCleanup) => {
        const room = this.state().currentRoom;
        if (room) {
            this.socketService.joinRoom(room);
        }
    });
  }

  // --- Event Handlers ---
  onRoomSelected(roomName: string): void {
    this.state.update(s => ({ ...s, currentRoom: roomName, messages: [], users: [] }));
  }

  onMessageSent(message: string): void {
    this.socketService.sendMessage(message);
  }
}
