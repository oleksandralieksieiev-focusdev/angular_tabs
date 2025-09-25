import { Injectable, signal } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Message, User } from '../core/models/message.model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SocketService {
  private socket: Socket;
  readonly connectionId = signal<string | undefined>(undefined);

  constructor() {
    this.socket = io('ws://localhost:3000');
    this.socket.on('connect', () => this.connectionId.set(this.socket.id));
    this.socket.on('disconnect', () => this.connectionId.set(undefined));
  }

  joinRoom(roomName: string): void {
    this.socket.emit('join_room', roomName);
  }

  sendMessage(message: string): void {
    this.socket.emit('send_message', message);
  }

  fromEvent<T>(eventName: string): Observable<T> {
    return new Observable<T>(observer => {
      this.socket.on(eventName, (data: T) => {
        observer.next(data);
      });

      return () => this.socket.off(eventName);
    });
  }
}
