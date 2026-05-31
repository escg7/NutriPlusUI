// src/app/core/services/auth.service.ts
import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiService = inject(ApiService);
  private router = inject(Router);
  
  private tokenKey = 'access_token';
  private refreshTokenKey = 'refresh_token';
  private userKey = 'user';
  
  async login(email: string, password: string): Promise<boolean> {
    try {
      const response = await this.apiService.login(email, password).toPromise();
      if (response?.success && response.data) {
        this.setTokens(response.data.accessToken, response.data.refreshToken);
        this.setCurrentUser(response.data.user);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  }
  
  async register(userData: any): Promise<boolean> {
    try {
      const response = await this.apiService.register(userData).toPromise();
      return response?.success || false;
    } catch (error) {
      console.error('Register error:', error);
      return false;
    }
  }
  
  logout(): void {
    this.apiService.logout().subscribe({
      next: () => {
        this.clearStorage();
        this.router.navigate(['/auth/login']);
      },
      error: () => {
        this.clearStorage();
        this.router.navigate(['/auth/login']);
      }
    });
  }
  
  refreshToken(): Promise<boolean> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) return Promise.resolve(false);
    
    return new Promise((resolve) => {
      this.apiService.refreshToken(refreshToken).subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.setTokens(response.data.accessToken, response.data.refreshToken);
            resolve(true);
          } else {
            resolve(false);
          }
        },
        error: () => {
          this.logout();
          resolve(false);
        }
      });
    });
  }
  
  setTokens(accessToken: string, refreshToken: string): void {
    localStorage.setItem(this.tokenKey, accessToken);
    localStorage.setItem(this.refreshTokenKey, refreshToken);
  }
  
  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }
  
  getRefreshToken(): string | null {
    return localStorage.getItem(this.refreshTokenKey);
  }
  
  setCurrentUser(user: any): void {
    localStorage.setItem(this.userKey, JSON.stringify(user));
  }
  
  getCurrentUser(): any {
    const user = localStorage.getItem(this.userKey);
    return user ? JSON.parse(user) : null;
  }
  
  getUserId(): string | null {
    return this.getCurrentUser()?.id || null;
  }
  
  getUserRole(): string | null {
    return this.getCurrentUser()?.role || null;
  }
  
  isAuthenticated(): boolean {
    return !!this.getToken();
  }
  
  private clearStorage(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.refreshTokenKey);
    localStorage.removeItem(this.userKey);
  }
}



// // src/app/core/services/auth.service.ts
// import { Injectable, inject } from '@angular/core';
// import { Router } from '@angular/router';
// import { ApiService } from './api.service';
// import { NotificationService } from './notification.service';

// @Injectable({ providedIn: 'root' })
// export class AuthService {
//   private apiService = inject(ApiService);
//   private router = inject(Router);
//   private notification = inject(NotificationService);
  
//   private tokenKey = 'access_token';
//   private refreshTokenKey = 'refresh_token';
//   private userKey = 'user';
  
//   async login(email: string, password: string): Promise<boolean> {
//     try {
//       const response = await this.apiService.login(email, password).toPromise();
//       if (response?.success && response.data) {
//         this.setTokens(response.data.accessToken, response.data.refreshToken);
//         this.setCurrentUser(response.data.user);
//         this.notification.showSuccess('¡Bienvenido de vuelta!');
//         return true;
//       }
//       return false;
//     } catch (error: any) {
//       this.notification.showError(error.message || 'Error al iniciar sesión');
//       return false;
//     }
//   }
  
//   async register(userData: any): Promise<boolean> {
//     try {
//       const response = await this.apiService.register(userData).toPromise();
//       if (response?.success) {
//         this.notification.showSuccess('Cuenta creada exitosamente. Por favor inicia sesión.');
//         return true;
//       }
//       return false;
//     } catch (error: any) {
//       this.notification.showError(error.message || 'Error al crear cuenta');
//       return false;
//     }
//   }
  
//   logout(): void {
//     this.apiService.logout().subscribe({
//       next: () => {
//         this.clearStorage();
//         this.router.navigate(['/auth/login']);
//         this.notification.showInfo('Sesión cerrada');
//       },
//       error: () => {
//         this.clearStorage();
//         this.router.navigate(['/auth/login']);
//       }
//     });
//   }
  
//   refreshToken(): Promise<boolean> {
//     const refreshToken = this.getRefreshToken();
//     if (!refreshToken) return Promise.resolve(false);
    
//     return new Promise((resolve) => {
//       this.apiService.refreshToken(refreshToken).subscribe({
//         next: (response) => {
//           if (response.success && response.data) {
//             this.setTokens(response.data.accessToken, response.data.refreshToken);
//             resolve(true);
//           } else {
//             resolve(false);
//           }
//         },
//         error: () => {
//           this.logout();
//           resolve(false);
//         }
//       });
//     });
//   }
  
//   setTokens(accessToken: string, refreshToken: string): void {
//     localStorage.setItem(this.tokenKey, accessToken);
//     localStorage.setItem(this.refreshTokenKey, refreshToken);
//   }
  
//   getToken(): string | null {
//     return localStorage.getItem(this.tokenKey);
//   }
  
//   getRefreshToken(): string | null {
//     return localStorage.getItem(this.refreshTokenKey);
//   }
  
//   setCurrentUser(user: any): void {
//     localStorage.setItem(this.userKey, JSON.stringify(user));
//   }
  
//   getCurrentUser(): any {
//     const user = localStorage.getItem(this.userKey);
//     return user ? JSON.parse(user) : null;
//   }
  
//   getUserId(): string | null {
//     return this.getCurrentUser()?.id || null;
//   }
  
//   getUserRole(): string | null {
//     return this.getCurrentUser()?.role || null;
//   }
  
//   isAuthenticated(): boolean {
//     return !!this.getToken();
//   }
  
//   private clearStorage(): void {
//     localStorage.removeItem(this.tokenKey);
//     localStorage.removeItem(this.refreshTokenKey);
//     localStorage.removeItem(this.userKey);
//   }
// }