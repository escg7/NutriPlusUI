// // src/app/features/auth/auth.component.ts
// import { Component, inject } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { FormsModule } from '@angular/forms';
// import { Router } from '@angular/router';

// @Component({
//   selector: 'app-auth',
//   standalone: true,
//   imports: [CommonModule, FormsModule],
//   template: `
//     <div style="display: flex; justify-content: center; align-items: center; min-height: 100vh; background: linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%);">
//       <div style="background: white; border-radius: 16px; box-shadow: 0 20px 40px rgba(0,0,0,0.1); width: 400px; padding: 32px;">
        
//         <div style="text-align: center; margin-bottom: 24px;">
//           <div style="display: inline-flex; align-items: center; justify-content: center; width: 80px; height: 80px; background: #4caf50; border-radius: 16px; margin-bottom: 16px;">
//             <span style="font-size: 40px;">🥗</span>
//           </div>
//           <h1 style="font-size: 28px; font-weight: bold; color: #1f2937; margin: 0;">NutriPlus</h1>
//           <p style="color: #6b7280; margin-top: 8px;">Nutrición personalizada para ti</p>
//         </div>
        
//         <div>
//           <div style="margin-bottom: 16px;">
//             <label style="display: block; margin-bottom: 8px; color: #374151;">Email</label>
//             <input type="email" [(ngModel)]="email" 
//                    style="width: 100%; padding: 12px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 14px;">
//           </div>
//           <div style="margin-bottom: 24px;">
//             <label style="display: block; margin-bottom: 8px; color: #374151;">Contraseña</label>
//             <input type="password" [(ngModel)]="password" 
//                    style="width: 100%; padding: 12px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 14px;">
//           </div>
//           <button (click)="onLogin()" 
//                   style="width: 100%; background: #4caf50; color: white; padding: 12px; border: none; border-radius: 8px; font-size: 16px; font-weight: 600; cursor: pointer;">
//             Iniciar Sesión
//           </button>
//         </div>
        
//         <div *ngIf="errorMessage" style="color: #f44336; text-align: center; margin-top: 16px; padding: 10px; background: #ffebee; border-radius: 8px;">
//           {{ errorMessage }}
//         </div>
        
//         <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e5e7eb; text-align: center;">
//           <p style="font-size: 12px; color: #9ca3af;">Credenciales de prueba:</p>
//           <p style="font-size: 11px; color: #6b7280;">admin&#64;nutriapp.com / Admin123!</p>
//           <p style="font-size: 11px; color: #6b7280;">paciente&#64;nutriapp.com / Paciente123!</p>
//         </div>
//       </div>
//     </div>
//   `
// })
// export class AuthComponent {
//   private router = inject(Router);
  
//   email = '';
//   password = '';
//   errorMessage = '';
  
//   onLogin() {
//     if (this.email === 'admin@nutriapp.com' && this.password === 'Admin123!') {
//       localStorage.setItem('access_token', 'fake-token');
//       localStorage.setItem('user', JSON.stringify({ id: '1', fullName: 'Administrador', role: 'doctor' }));
//       this.router.navigate(['/doctor']);
//     } else if (this.email === 'paciente@nutriapp.com' && this.password === 'Paciente123!') {
//       localStorage.setItem('access_token', 'fake-token');
//       localStorage.setItem('user', JSON.stringify({ id: '2', fullName: 'Paciente', role: 'patient' }));
//       this.router.navigate(['/patient']);
//     } else {
//       this.errorMessage = 'Credenciales inválidas. Use: admin@nutriapp.com / Admin123!';
//     }
//   }
// }



// // src/app/features/auth/auth.component.ts
// import { Component } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { FormsModule } from '@angular/forms';

// @Component({
//   selector: 'app-auth',
//   standalone: true,
//   imports: [CommonModule, FormsModule],
//   template: `
//     <div style="display: flex; justify-content: center; align-items: center; min-height: 100vh; background: linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%);">
//       <div style="background: white; border-radius: 16px; box-shadow: 0 20px 40px rgba(0,0,0,0.1); width: 400px; padding: 32px;">
        
//         <!-- Logo -->
//         <div style="text-align: center; margin-bottom: 24px;">
//           <div style="display: inline-flex; align-items: center; justify-content: center; width: 80px; height: 80px; background: #4caf50; border-radius: 16px; margin-bottom: 16px;">
//             <span style="font-size: 40px;">🥗</span>
//           </div>
//           <h1 style="font-size: 28px; font-weight: bold; color: #1f2937; margin: 0;">NutriPlus</h1>
//           <p style="color: #6b7280; margin-top: 8px;">Nutrición personalizada para ti</p>
//         </div>
        
//         <!-- Login Form -->
//         <div *ngIf="activeTab === 'login'">
//           <div style="margin-bottom: 16px;">
//             <label style="display: block; margin-bottom: 8px; color: #374151;">Email</label>
//             <input type="email" [(ngModel)]="email" 
//                    style="width: 100%; padding: 12px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 14px;">
//           </div>
//           <div style="margin-bottom: 24px;">
//             <label style="display: block; margin-bottom: 8px; color: #374151;">Contraseña</label>
//             <input type="password" [(ngModel)]="password" 
//                    style="width: 100%; padding: 12px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 14px;">
//           </div>
//           <button (click)="onLogin()" 
//                   style="width: 100%; background: #4caf50; color: white; padding: 12px; border: none; border-radius: 8px; font-size: 16px; font-weight: 600; cursor: pointer;">
//             Iniciar Sesión
//           </button>
//         </div>
        
//         <!-- Mensaje de error -->
//         <div *ngIf="errorMessage" style="color: #f44336; text-align: center; margin-top: 16px; padding: 10px; background: #ffebee; border-radius: 8px;">
//           {{ errorMessage }}
//         </div>
        
//         <!-- Credenciales de prueba -->
//         <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e5e7eb; text-align: center;">
//           <p style="font-size: 12px; color: #9ca3af;">Credenciales de prueba:</p>
//           <p style="font-size: 11px; color: #6b7280;">admin&#64;nutriapp.com / Admin123!</p>
//           <p style="font-size: 11px; color: #6b7280;">paciente&#64;nutriapp.com / Paciente123!</p>
//         </div>
//       </div>
//     </div>
//   `
// })
// export class AuthComponent {
//   activeTab: 'login' | 'register' = 'login';
//   email = '';
//   password = '';
//   errorMessage = '';
  
//   onLogin() {
//     if (this.email === 'admin@nutriapp.com' && this.password === 'Admin123!') {
//       localStorage.setItem('access_token', 'fake-token');
//       localStorage.setItem('user', JSON.stringify({ id: '1', fullName: 'Administrador', role: 'doctor' }));
//       window.location.href = '/doctor';
//     } else if (this.email === 'paciente@nutriapp.com' && this.password === 'Paciente123!') {
//       localStorage.setItem('access_token', 'fake-token');
//       localStorage.setItem('user', JSON.stringify({ id: '2', fullName: 'Paciente', role: 'patient' }));
//       window.location.href = '/patient';
//     } else {
//       this.errorMessage = 'Credenciales inválidas. Use: admin@nutriapp.com / Admin123!';
//     }
//   }
// }



// // src/app/features/auth/auth.component.ts
// import { Component } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { FormsModule } from '@angular/forms';

// @Component({
//   selector: 'app-auth',
//   standalone: true,
//   imports: [CommonModule, FormsModule],
//   template: `
//     <div style="display: flex; justify-content: center; align-items: center; min-height: 100vh; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
//       <div style="background: white; padding: 40px; border-radius: 16px; box-shadow: 0 20px 40px rgba(0,0,0,0.1); width: 400px;">
//         <h1 style="text-align: center; color: #4caf50; margin-bottom: 8px;">🥗 NutriPlus</h1>
//         <p style="text-align: center; color: #666; margin-bottom: 30px;">Nutrición personalizada para ti</p>
        
//         <div>
//           <div style="margin-bottom: 16px;">
//             <label style="display: block; margin-bottom: 8px;">Email</label>
//             <input type="email" [(ngModel)]="email" 
//                    style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 8px;">
//           </div>
//           <div style="margin-bottom: 24px;">
//             <label style="display: block; margin-bottom: 8px;">Contraseña</label>
//             <input type="password" [(ngModel)]="password" 
//                    style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 8px;">
//           </div>
//           <button (click)="onLogin()" 
//                   style="width: 100%; background: #4caf50; color: white; padding: 12px; border: none; border-radius: 8px; font-size: 16px; cursor: pointer;">
//             Iniciar Sesión
//           </button>
//         </div>
        
//         <div *ngIf="errorMessage" style="color: red; text-align: center; margin-top: 16px; padding: 10px; background: #ffebee; border-radius: 8px;">
//           {{ errorMessage }}
//         </div>
        
//         <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #eee; text-align: center;">
//           <p style="font-size: 12px; color: #999;">Credenciales de prueba:</p>
//           <p style="font-size: 11px;">admin&#64;nutriapp.com / Admin123!</p>
//           <p style="font-size: 11px;">paciente&#64;nutriapp.com / Paciente123!</p>
//         </div>
//       </div>
//     </div>
//   `
// })
// export class AuthComponent {
//   email = '';
//   password = '';
//   errorMessage = '';
  
//   onLogin() {
//     if (this.email === 'admin@nutriapp.com' && this.password === 'Admin123!') {
//       localStorage.setItem('access_token', 'fake-token');
//       localStorage.setItem('user', JSON.stringify({ id: '1', fullName: 'Administrador', role: 'doctor' }));
//       window.location.href = '/doctor';
//     } else if (this.email === 'paciente@nutriapp.com' && this.password === 'Paciente123!') {
//       localStorage.setItem('access_token', 'fake-token');
//       localStorage.setItem('user', JSON.stringify({ id: '2', fullName: 'Paciente', role: 'patient' }));
//       window.location.href = '/patient';
//     } else {
//       this.errorMessage = 'Credenciales inválidas. Use: admin@nutriapp.com / Admin123!';
//     }
//   }
// }





import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { GeolocationService } from '../../core/services/geolocation.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center p-4">
      <div class="max-w-md w-full">
        <!-- Logo -->
        <div class="text-center mb-8">
          <div class="inline-flex items-center justify-center w-20 h-20 bg-primary-600 rounded-2xl shadow-lg mb-4">
            <span class="text-4xl">🥗</span>
          </div>
          <h1 class="text-3xl font-bold text-gray-800">NutriApp</h1>
          <p class="text-gray-600 mt-2">Nutrición personalizada para ti</p>
        </div>
        
        <!-- Card -->
        <div class="bg-white rounded-2xl shadow-xl p-8">
          <!-- Tabs -->
          <div class="flex space-x-1 mb-8 bg-gray-100 rounded-lg p-1">
            <button (click)="activeTab = 'login'" 
                    class="flex-1 py-2 rounded-lg font-medium transition-all"
                    [class.bg-white]="activeTab === 'login'"
                    [class.text-primary-600]="activeTab === 'login'"
                    [class.shadow-sm]="activeTab === 'login'">
              Iniciar Sesión
            </button>
            <button (click)="activeTab = 'register'"
                    class="flex-1 py-2 rounded-lg font-medium transition-all"
                    [class.bg-white]="activeTab === 'register'"
                    [class.text-primary-600]="activeTab === 'register'"
                    [class.shadow-sm]="activeTab === 'register'">
              Registrarse
            </button>
          </div>
          
          <!-- Login Form -->
          <form *ngIf="activeTab === 'login'" [formGroup]="loginForm" (ngSubmit)="onLogin()" class="space-y-4">
            <div>
              <label class="input-label">Email</label>
              <input type="email" formControlName="email" class="input-field" placeholder="tu@email.com">
              <div *ngIf="loginForm.get('email')?.touched && loginForm.get('email')?.invalid" class="input-error">
                Email inválido
              </div>
            </div>
            
            <div>
              <label class="input-label">Contraseña</label>
              <input type="password" formControlName="password" class="input-field" placeholder="••••••••">
              <div *ngIf="loginForm.get('password')?.touched && loginForm.get('password')?.invalid" class="input-error">
                La contraseña es requerida
              </div>
            </div>
            
            <div class="flex justify-end">
              <a routerLink="/auth/forgot-password" class="text-sm text-primary-600 hover:underline">¿Olvidaste tu contraseña?</a>
            </div>
            
            <button type="submit" class="btn-primary w-full py-3" [disabled]="loginForm.invalid || isLoading">
              <span *ngIf="!isLoading">Iniciar Sesión</span>
              <span *ngIf="isLoading" class="inline-flex items-center">
                <svg class="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Cargando...
              </span>
            </button>
            <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e5e7eb; text-align: center;">
              <p style="font-size: 12px; color: #9ca3af;">Credenciales de prueba:</p>
              <p style="font-size: 11px; color: #6b7280;">admin&#64;nutriapp.com / Admin123!</p>
              <p style="font-size: 11px; color: #6b7280;">paciente&#64;nutriapp.com / Paciente123!</p>
            </div>
          </form>
          
          <!-- Register Form -->
          <form *ngIf="activeTab === 'register'" [formGroup]="registerForm" (ngSubmit)="onRegister()" class="space-y-4">
            <div>
              <label class="input-label">Nombre Completo</label>
              <input type="text" formControlName="fullName" class="input-field" placeholder="Juan Pérez">
              <div *ngIf="registerForm.get('fullName')?.touched && registerForm.get('fullName')?.invalid" class="input-error">
                Nombre completo requerido
              </div>
            </div>
            
            <div>
              <label class="input-label">Email</label>
              <input type="email" formControlName="email" class="input-field" placeholder="tu@email.com">
              <div *ngIf="registerForm.get('email')?.touched && registerForm.get('email')?.invalid" class="input-error">
                Email inválido
              </div>
            </div>
            
            <div>
              <label class="input-label">Contraseña</label>
              <input type="password" formControlName="password" class="input-field" placeholder="••••••••">
              <div *ngIf="registerForm.get('password')?.touched && registerForm.get('password')?.invalid" class="input-error">
                <span *ngIf="registerForm.get('password')?.errors?.['required']">La contraseña es requerida</span>
                <span *ngIf="registerForm.get('password')?.errors?.['minlength']">Mínimo 8 caracteres</span>
                <span *ngIf="registerForm.get('password')?.errors?.['pattern']">Debe incluir mayúscula, minúscula, número y carácter especial</span>
              </div>
            </div>
            
            <div>
              <label class="input-label">Confirmar Contraseña</label>
              <input type="password" formControlName="confirmPassword" class="input-field" placeholder="••••••••">
              <div *ngIf="registerForm.errors?.['mismatch'] && registerForm.get('confirmPassword')?.touched" class="input-error">
                Las contraseñas no coinciden
              </div>
            </div>
            
            <div>
              <label class="input-label">País</label>
              <select formControlName="countryCode" class="input-field">
                <option value="ES">🇪🇸 España</option>
                <option value="MX">🇲🇽 México</option>
                <option value="AR">🇦🇷 Argentina</option>
                <option value="CO">🇨🇴 Colombia</option>
                <option value="PE">🇵🇪 Perú</option>
                <option value="CL">🇨🇱 Chile</option>
                <option value="US">🇺🇸 Estados Unidos</option>
              </select>
            </div>
            
            <div *ngIf="detectedLocation" class="text-xs text-gray-500 text-center">
              📍 Detectado: {{ detectedLocation.country }}
            </div>

            <button type="submit" class="btn-primary w-full py-3" [disabled]="registerForm.invalid || isLoading">
              <span *ngIf="!isLoading">Crear Cuenta</span>
              <span *ngIf="isLoading" class="inline-flex items-center">
                <svg class="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Cargando...
              </span>
            </button>
          </form>
        </div>
        
        <!-- Terms -->
        <p class="text-center text-xs text-gray-500 mt-8">
          Al continuar, aceptas nuestros 
          <a href="#" class="text-primary-600 hover:underline">Términos de Servicio</a> y 
          <a href="#" class="text-primary-600 hover:underline">Política de Privacidad</a>
        </p>
      </div>
    </div>
  `
})
export class AuthComponent implements OnInit {
  private fb = inject(FormBuilder);
  private apiService = inject(ApiService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private notificationService = inject(NotificationService);
  private geolocationService = inject(GeolocationService);
  
  activeTab: 'login' | 'register' = 'login';
  isLoading = false;
  detectedLocation: any = null;
  errorMessage: string = '';
  
  loginForm: FormGroup;
  registerForm: FormGroup;
  
  constructor() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });
    
    this.registerForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)
      ]],
      confirmPassword: ['', [Validators.required]],
      countryCode: ['ES'],
      role: ['patient']
    }, { validators: this.passwordMatchValidator });
  }
  
  ngOnInit(): void {
    this.detectLocation();
  }
  
  async detectLocation(): Promise<void> {
    this.detectedLocation = await this.geolocationService.getUserLocation().toPromise();
    if (this.detectedLocation?.countryCode) {
      this.registerForm.patchValue({ countryCode: this.detectedLocation.countryCode });
    }
  }
  
  passwordMatchValidator(group: FormGroup): any {
    const password = group.get('password')?.value;
    const confirm = group.get('confirmPassword')?.value;
    return password === confirm ? null : { mismatch: true };
  }
  
  onLogin(): void {
    if (this.loginForm.invalid) return;
    
    this.isLoading = true;
    const { email, password } = this.loginForm.value;
    
    //Solo mientras backend no tenga endpoint de login implementado, luego eliminar este bloque
    if (email === 'admin@nutriapp.com' && password === 'Admin123!') {
      localStorage.setItem('access_token', 'fake-token');
      localStorage.setItem('user', JSON.stringify({ id: '1', fullName: 'Administrador', role: 'doctor' }));
      this.router.navigate(['/doctor']);
    } else if (email === 'paciente@nutriapp.com' && password === 'Paciente123!') {
      localStorage.setItem('access_token', 'fake-token');
      localStorage.setItem('user', JSON.stringify({ id: '2', fullName: 'Paciente', role: 'patient' }));
      this.router.navigate(['/patient']);
    } else {
      this.errorMessage = 'Credenciales inválidas. Use: admin@nutriapp.com / Admin123!';
    }
    
    this.apiService.login(email, password).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.authService.setTokens(res.data.accessToken, res.data.refreshToken);
          this.authService.setCurrentUser(res.data.user);
          this.notificationService.showSuccess('¡Bienvenido de vuelta!');
          
          // Redirigir según rol
          if (res.data.user.role === 'doctor') {
            this.router.navigate(['/doctor/dashboard']);
          } else {
            this.router.navigate(['/patient/dashboard']);
          }
        }
        this.isLoading = false;
      },
      error: (error) => {
        this.notificationService.showError(error.message || 'Error al iniciar sesión');
        this.isLoading = false;
      }
    });
  }
  
  onRegister(): void {
    if (this.registerForm.invalid) return;
    
    this.isLoading = true;
    const { confirmPassword, ...userData } = this.registerForm.value;
    
    this.apiService.register(userData).subscribe({
      next: (res) => {
        if (res.success) {
          this.notificationService.showSuccess('Cuenta creada exitosamente. Por favor inicia sesión.');
          this.activeTab = 'login';
          this.loginForm.patchValue({ email: userData.email });
        }
        this.isLoading = false;
      },
      error: (error) => {
        this.notificationService.showError(error.message || 'Error al crear cuenta');
        this.isLoading = false;
      }
    });
  }
}