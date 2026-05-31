// src/app/features/notifications/notifications.component.ts (Mejorado)
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="max-w-4xl mx-auto">
      <!-- Header -->
      <div class="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-6 text-white mb-6">
        <div class="flex justify-between items-center">
          <div>
            <h1 class="text-2xl font-bold">🔔 Notificaciones</h1>
            <p class="text-primary-100 mt-1">Mantente al día con tu progreso</p>
          </div>
          <button *ngIf="notifications.length > 0" (click)="markAllAsRead()" 
                  class="bg-white/20 px-4 py-2 rounded-lg text-sm hover:bg-white/30 transition">
            Marcar todas como leídas
          </button>
        </div>
      </div>
      
      <div *ngIf="isLoading" class="bg-white rounded-xl shadow-sm p-8 text-center">
        <div class="spinner mx-auto"></div>
        <p class="text-gray-500 mt-2">Cargando notificaciones...</p>
      </div>
      
      <div *ngIf="!isLoading && notifications.length === 0" class="bg-white rounded-xl shadow-sm p-12 text-center">
        <div class="text-6xl mb-4">🔕</div>
        <h3 class="text-lg font-medium text-gray-800">No tienes notificaciones</h3>
        <p class="text-gray-400 text-sm mt-1">Cuando recibas novedades, aparecerán aquí</p>
      </div>
      
      <div class="bg-white rounded-xl shadow-sm overflow-hidden">
        <div *ngFor="let notif of notifications" 
             class="border-b last:border-0 hover:bg-gray-50 transition-colors cursor-pointer"
             [class.bg-blue-50]="!notif.read"
             (click)="markAsRead(notif)">
          <div class="p-4">
            <div class="flex items-start space-x-3">
              <div class="w-10 h-10 rounded-full flex items-center justify-center"
                   [class.bg-green-100]="notif.type === 'achievement'"
                   [class.bg-blue-100]="notif.type === 'reminder'"
                   [class.bg-purple-100]="notif.type === 'update'"
                   [class.bg-yellow-100]="notif.type === 'alert'">
                <span class="text-xl">{{ getIcon(notif.type) }}</span>
              </div>
              <div class="flex-1">
                <div class="flex justify-between items-start">
                  <h4 class="font-medium text-gray-800" [class.font-semibold]="!notif.read">{{ notif.title }}</h4>
                  <span class="text-xs text-gray-400">{{ notif.createdAt | date:'dd/MM/yyyy HH:mm' }}</span>
                </div>
                <p class="text-sm text-gray-600 mt-1">{{ notif.message }}</p>
                <div *ngIf="notif.actionUrl" class="mt-2">
                  <a [routerLink]="notif.actionUrl" class="text-primary-600 text-sm hover:underline">Ver detalles →</a>
                </div>
              </div>
              <span *ngIf="!notif.read" class="w-2 h-2 bg-primary-500 rounded-full"></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class NotificationsComponent implements OnInit {
  private apiService = inject(ApiService);
  private notificationService = inject(NotificationService);
  
  notifications: any[] = [];
  isLoading = true;
  
  ngOnInit(): void {
    this.loadNotifications();
  }
  
  loadNotifications(): void {
    this.apiService.get('/notifications').subscribe({
      next: (res) => {
        // if (res.success) this.notifications = res.data || [];
        this.isLoading = false;
      },
      error: () => this.isLoading = false
    });
  }
  
  getIcon(type: string): string {
    const icons: Record<string, string> = {
      achievement: '🏆',
      reminder: '⏰',
      update: '🔄',
      alert: '⚠️',
      meal: '🍽️',
      water: '💧',
      weight: '⚖️'
    };
    return icons[type] || '📌';
  }
  
  markAsRead(notification: any): void {
    if (notification.read) return;
    
    this.apiService.put(`/notifications/${notification.id}/read`).subscribe({
      next: () => {
        notification.read = true;
      }
    });
  }
  
  markAllAsRead(): void {
    this.apiService.post('/notifications/mark-all-read').subscribe({
      next: () => {
        this.notifications.forEach(n => n.read = true);
        this.notificationService.showSuccess('Todas las notificaciones marcadas como leídas');
      }
    });
  }
}