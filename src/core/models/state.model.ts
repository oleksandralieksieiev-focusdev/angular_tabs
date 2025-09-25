import { Message, User } from './message.model';

export interface ChatState {
  rooms: string[];
  users: User[];
  messages: Message[];
  currentRoom: string | null;
  currentUser: User | null;
  error: string | null;
}
