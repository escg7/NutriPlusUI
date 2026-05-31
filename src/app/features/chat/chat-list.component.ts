// src/app/features/chat/chat-list.component.ts (Mejorado)
import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ChatService } from '../../core/services/chat.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-chat-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="max-w-4xl mx-auto">
      <!-- Header -->
      <div class="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-6 text-white mb-6">
        <h1 class="text-2xl font-bold">💬 Mensajes</h1>
        <p class="text-primary-100 mt-1">Comunícate con tu nutricionista</p>
      </div>
      
      <div class="bg-white rounded-xl shadow-sm overflow-hidden">
        <!-- Search -->
        <div class="p-4 border-b">
          <div class="relative">
            <svg class="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
            </svg>
            <input type="text" [(ngModel)]="searchTerm" (input)="filterRooms()" 
                   placeholder="Buscar conversación..." 
                   class="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500">
          </div>
        </div>
        
        <div *ngIf="isLoading" class="p-8 text-center">
          <div class="spinner mx-auto"></div>
          <p class="text-gray-500 mt-2">Cargando conversaciones...</p>
        </div>
        
        <div *ngIf="!isLoading && filteredRooms.length === 0" class="p-8 text-center">
          <div class="text-6xl mb-4 opacity-50">💬</div>
          <h3 class="text-gray-600 font-medium">No hay conversaciones</h3>
          <p class="text-gray-400 text-sm mt-1">Cuando un profesional te contacte, aparecerá aquí</p>
          <button *ngIf="user?.role === 'patient'" (click)="contactDoctor()" class="btn-primary mt-4">
            Contactar Nutricionista
          </button>
        </div>
        
        <div *ngFor="let room of filteredRooms" class="border-b hover:bg-gray-50 transition-colors cursor-pointer" [routerLink]="['/chat', room.roomId]">
          <div class="flex items-center p-4">
            <div class="relative">
              <img [src]="room.otherUser?.profileImage || 'assets/default-avatar.png'" 
                   class="w-12 h-12 rounded-full object-cover">
              <span class="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></span>
            </div>
            <div class="ml-3 flex-1">
              <div class="flex justify-between items-start">
                <span class="font-medium text-gray-800">{{ room.otherUser?.fullName }}</span>
                <span class="text-xs text-gray-400">{{ room.lastMessageAt | date:'shortTime' }}</span>
              </div>
              <div class="flex justify-between items-center mt-1">
                <p class="text-sm text-gray-500 truncate max-w-[200px]">{{ room.lastMessage || 'Nuevo chat' }}</p>
                <span *ngIf="room.unreadCount > 0" class="bg-primary-500 text-white text-xs rounded-full px-2 py-0.5">
                  {{ room.unreadCount }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ChatListComponent implements OnInit, OnDestroy {
  private apiService = inject(ApiService);
  private chatService = inject(ChatService);
  private authService = inject(AuthService);
  
  user: any = null;
  rooms: any[] = [];
  filteredRooms: any[] = [];
  searchTerm = '';
  isLoading = true;
  
  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();
    this.loadRooms();
    
    this.chatService.onReceiveMessage().subscribe(() => this.loadRooms());
  }
  
  ngOnDestroy(): void {
    this.chatService.disconnect();
  }
  
  loadRooms(): void {
    this.isLoading = true;
    this.apiService.getChatRooms().subscribe({
      next: (res) => {
        if (res.success) {
          this.rooms = res.data || [];
          this.filteredRooms = [...this.rooms];
        }
        this.isLoading = false;
      },
      error: () => this.isLoading = false
    });
  }
  
  filterRooms(): void {
    if (!this.searchTerm.trim()) {
      this.filteredRooms = this.rooms;
    } else {
      const term = this.searchTerm.toLowerCase();
      this.filteredRooms = this.rooms.filter(room =>
        room.otherUser?.fullName?.toLowerCase().includes(term)
      );
    }
  }
  
  contactDoctor(): void {
    // this.notificationService.showInfo('Funcionalidad en desarrollo. Pronto podrás contactar a un nutricionista.');
  }
}