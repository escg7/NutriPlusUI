// src/app/core/interceptors/error.interceptor.ts
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
// Router import removed to avoid module resolution errors; use window.location for navigation
import { catchError, throwError } from 'rxjs';
import { NotificationService } from '../services/notification.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  // avoid importing Router to prevent "Cannot find module '@angular/router'" errors
  // use window.location to redirect when needed
  const notification = inject(NotificationService);
  
  return next(req).pipe(
    catchError((error) => {
      if (error.status === 401) {
        notification.showError('Sesión expirada. Por favor, inicia sesión nuevamente');
        localStorage.clear();
        // fallback navigation without Router
        window.location.href = '/auth/login';
      } else if (error.status === 403) {
        notification.showError('No tienes permisos para realizar esta acción');
      } else if (error.status === 404) {
        notification.showError('Recurso no encontrado');
      } else if (error.status === 500) {
        notification.showError('Error del servidor. Intenta más tarde');
      } else if (error.error?.error) {
        notification.showError(error.error.error);
      }
      
      return throwError(() => error);
    })
  );
};