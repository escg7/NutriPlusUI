// src/app/core/services/chat.service.ts
import { Injectable, inject } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { BehaviorSubject, Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class ChatService {
  private authService = inject(AuthService);
  private socket: Socket | null = null;
  
  private receiveMessageSubject = new BehaviorSubject<any>(null);
  private userTypingSubject = new BehaviorSubject<any>(null);
  private messagesReadSubject = new BehaviorSubject<any>(null);
  private unreadCountSubject = new BehaviorSubject<number>(0);
  
  constructor() {
    this.initializeSocket();
  }
  
  private initializeSocket(): void {
    const token = this.authService.getToken();
    if (!token) return;
    
    this.socket = io('https://localhost:3000', {
      path: '/socket.io',
      transports: ['websocket'],
      auth: { token }
    });
    
    this.socket.on('connect', () => {
      console.log('🔌 Socket.IO conectado');
    });
    
    this.socket.on('receive_message', (message) => {
      this.receiveMessageSubject.next(message);
    });
    
    this.socket.on('user_typing', (data) => {
      this.userTypingSubject.next(data);
    });
    
    this.socket.on('messages_read', (data) => {
      this.messagesReadSubject.next(data);
    });
    
    this.socket.on('unread_count_update', (data) => {
      this.unreadCountSubject.next(data.totalUnread);
    });
    
    this.socket.on('disconnect', () => {
      console.log('🔌 Socket.IO desconectado');
    });
  }
  
  sendMessage(receiverId: string, message: string, messageType: string = 'text', fileUrl?: string): void {
    this.socket?.emit('send_message', { receiverId, message, messageType, fileUrl });
  }
  
  sendTyping(receiverId: string, isTyping: boolean): void {
    if (isTyping) {
      this.socket?.emit('typing', { receiverId });
    } else {
      this.socket?.emit('stop_typing', { receiverId });
    }
  }
  
  markMessagesAsRead(roomId: string, messageIds: string[]): void {
    this.socket?.emit('mark_read', { roomId, messageIds });
  }
  
  onReceiveMessage(): Observable<any> {
    return this.receiveMessageSubject.asObservable();
  }
  
  onUserTyping(): Observable<any> {
    return this.userTypingSubject.asObservable();
  }
  
  onMessagesRead(): Observable<any> {
    return this.messagesReadSubject.asObservable();
  }
  
  onUnreadCountUpdate(): Observable<number> {
    return this.unreadCountSubject.asObservable();
  }
  
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }
}