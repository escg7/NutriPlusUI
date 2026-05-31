// src/app/core/services/notification.service.ts
import { Injectable, inject } from '@angular/core';
import { ToastrService } from 'ngx-toastr';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private toastr = inject(ToastrService);
  
  showSuccess(message: string, title?: string): void {
    this.toastr.success(message, title || 'Éxito', {
      positionClass: 'toast-top-right',
      timeOut: 3000,
      progressBar: true
    });
  }
  
  showError(message: string, title?: string): void {
    this.toastr.error(message, title || 'Error', {
      positionClass: 'toast-top-right',
      timeOut: 5000,
      progressBar: true
    });
  }
  
  showWarning(message: string, title?: string): void {
    this.toastr.warning(message, title || 'Advertencia', {
      positionClass: 'toast-top-right',
      timeOut: 4000,
      progressBar: true
    });
  }
  
  showInfo(message: string, title?: string): void {
    this.toastr.info(message, title || 'Información', {
      positionClass: 'toast-top-right',
      timeOut: 3000,
      progressBar: true
    });
  }
}