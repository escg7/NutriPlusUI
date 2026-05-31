// src/app/features/chat/chat-room.component.ts
import { Component, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewChecked, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ChatService } from '../../core/services/chat.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-chat-room',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="flex flex-col h-[calc(100vh-120px)] max-w-3xl mx-auto bg-white rounded-xl shadow-sm overflow-hidden">
      <!-- Header -->
      <div class="p-4 border-b bg-gradient-to-r from-primary-50 to-white flex items-center space-x-3">
        <button (click)="goBack()" class="text-gray-500 hover:text-gray-700">←</button>
        <img [src]="otherUser?.profileImage || 'assets/default-avatar.png'" class="w-10 h-10 rounded-full object-cover">
        <div>
          <h3 class="font-semibold">{{ otherUser?.fullName }}</h3>
          <p class="text-xs text-gray-500">
            {{ otherUser?.role === 'doctor' ? '👨‍⚕️ Nutricionista' : '👤 Paciente' }}
            <span *ngIf="isTyping" class="text-primary-500"> - Escribiendo...</span>
          </p>
        </div>
      </div>
      
      <!-- Messages -->
      <div class="flex-1 overflow-y-auto p-4 space-y-3" #messageContainer>
        <div *ngFor="let message of messages" class="flex" [class.justify-end]="message.senderId === currentUserId">
          <div class="max-w-[75%] rounded-2xl p-3" 
               [class.bg-primary-500]="message.senderId === currentUserId"
               [class.bg-gray-100]="message.senderId !== currentUserId">
            <p class="text-sm" [class.text-white]="message.senderId === currentUserId">
              {{ message.message }}
            </p>
            <p class="text-xs mt-1 opacity-70" [class.text-white]="message.senderId === currentUserId">
              {{ message.createdAt | date:'shortTime' }}
              <span *ngIf="message.senderId === currentUserId && message.read" class="ml-1">✓✓</span>
            </p>
          </div>
        </div>
      </div>
      
      <!-- Input -->
      <div class="p-4 border-t bg-white">
        <div class="flex space-x-2">
          <button (click)="fileInput.click()" class="p-2 rounded-full hover:bg-gray-100">📎</button>
          <input type="file" #fileInput hidden (change)="uploadFile($event)" accept="image/*">
          <input type="text" [(ngModel)]="newMessage" 
                 placeholder="Escribe un mensaje..." 
                 class="flex-1 input-field py-2"
                 (keyup.enter)="sendMessage()"
                 (focus)="onTypingStart()"
                 (blur)="onTypingStop()">
          <button (click)="sendMessage()" [disabled]="!newMessage.trim()" 
                  class="btn-primary px-4 disabled:opacity-50">Enviar</button>
        </div>
      </div>
    </div>
  `
})
export class ChatRoomComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('messageContainer') private messageContainer!: ElementRef;
  
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private apiService = inject(ApiService);
  private chatService = inject(ChatService);
  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);
  
  roomId = '';
  otherUser: any = null;
  messages: any[] = [];
  newMessage = '';
  currentUserId = '';
  isTyping = false;
  isLoading = true;
  private typingTimeout: any;
  private subscriptions: Subscription[] = [];
  
  ngOnInit(): void {
    this.roomId = this.route.snapshot.paramMap.get('roomId') || '';
    this.currentUserId = this.authService.getUserId() || '';
    this.loadData();
    this.setupSocket();
  }
  
  ngAfterViewChecked(): void {
    this.scrollToBottom();
  }
  
  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
    if (this.typingTimeout) clearTimeout(this.typingTimeout);
  }
  
  loadData(): void {
    this.apiService.getChatRooms().subscribe({
      next: (res) => {
        if (res.success) {
          const room = res.data.find((r: any) => r.roomId === this.roomId);
          this.otherUser = room?.otherUser;
        }
      }
    });
    
    this.apiService.getMessages(this.roomId, 100).subscribe({
      next: (res) => {
        if (res.success) {
          this.messages = res.data;
          this.isLoading = false;
          this.markAsRead();
        }
      },
      error: () => this.isLoading = false
    });
  }
  
  setupSocket(): void {
    this.subscriptions.push(
      this.chatService.onReceiveMessage().subscribe((message) => {
        if (message.chatRoomId === this.roomId) {
          this.messages.push(message);
          this.scrollToBottom();
          if (message.senderId !== this.currentUserId) this.markAsRead();
        }
      })
    );
    
    this.subscriptions.push(
      this.chatService.onUserTyping().subscribe((data) => {
        if (data.userId === this.otherUser?.id) this.isTyping = data.isTyping;
      })
    );
  }
  
  sendMessage(): void {
    if (!this.newMessage.trim()) return;
    this.chatService.sendMessage(this.otherUser.id, this.newMessage);
    this.newMessage = '';
    this.onTypingStop();
  }
  
  uploadFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.apiService.uploadChatFile(input.files[0]).subscribe({
        next: (res) => {
          if (res.success) {
            this.chatService.sendMessage(this.otherUser.id, '📷 Imagen', 'image', res.data.fileUrl);
          }
        },
        error: () => this.notificationService.showError('Error al subir imagen')
      });
    }
  }
  
  onTypingStart(): void {
    this.chatService.sendTyping(this.otherUser.id, true);
    if (this.typingTimeout) clearTimeout(this.typingTimeout);
    this.typingTimeout = setTimeout(() => this.onTypingStop(), 2000);
  }
  
  onTypingStop(): void {
    this.chatService.sendTyping(this.otherUser.id, false);
    clearTimeout(this.typingTimeout);
  }
  
  markAsRead(): void {
    const unreadMessages = this.messages.filter(m => m.senderId !== this.currentUserId && !m.read);
    if (unreadMessages.length) {
      const messageIds = unreadMessages.map(m => m.id);
      this.chatService.markMessagesAsRead(this.roomId, messageIds);
    }
  }
  
  scrollToBottom(): void {
    setTimeout(() => {
      if (this.messageContainer) {
        this.messageContainer.nativeElement.scrollTop = this.messageContainer.nativeElement.scrollHeight;
      }
    }, 100);
  }
  
  goBack(): void {
    this.router.navigate(['/chat']);
  }
}