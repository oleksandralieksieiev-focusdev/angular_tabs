export interface User {
  id: string;
  username: string;
}

export interface Message {
  text: string;
  sender: User;
  timestamp: Date;
}
