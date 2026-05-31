// src/app/features/profile/profile.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="max-w-4xl mx-auto space-y-6">
      <!-- Header -->
      <div class="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-6 text-white">
        <div class="flex items-center space-x-4">
          <div class="relative">
            <img [src]="user?.profileImage || 'assets/default-avatar.png'" 
                 class="w-20 h-20 rounded-full object-cover border-4 border-white shadow-lg">
            <button (click)="changePhoto()" class="absolute bottom-0 right-0 bg-white rounded-full p-1 shadow-md">
              <svg class="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path>
              </svg>
            </button>
          </div>
          <div>
            <h1 class="text-2xl font-bold">{{ user?.fullName }}</h1>
            <p class="text-primary-100">{{ user?.email }}</p>
            <p class="text-sm text-primary-200 mt-1 capitalize">
              {{ user?.role === 'doctor' ? '👨‍⚕️ Nutricionista' : user?.role === 'patient' ? '👤 Paciente' : '👑 Administrador' }}
            </p>
          </div>
        </div>
      </div>
      
      <!-- Tabs -->
      <div class="flex space-x-1 bg-white rounded-lg p-1 shadow-sm">
        <button (click)="activeTab = 'info'" 
                class="flex-1 py-2 rounded-lg font-medium transition-all"
                [class.bg-primary-50]="activeTab === 'info'"
                [class.text-primary-600]="activeTab === 'info'">
          📋 Información Personal
        </button>
        <button (click)="activeTab = 'stats'" 
                class="flex-1 py-2 rounded-lg font-medium transition-all"
                [class.bg-primary-50]="activeTab === 'stats'"
                [class.text-primary-600]="activeTab === 'stats'">
          📊 Estadísticas
        </button>
        <button (click)="activeTab = 'security'" 
                class="flex-1 py-2 rounded-lg font-medium transition-all"
                [class.bg-primary-50]="activeTab === 'security'"
                [class.text-primary-600]="activeTab === 'security'">
          🔒 Seguridad
        </button>
        <button (click)="activeTab = 'activity'" 
                class="flex-1 py-2 rounded-lg font-medium transition-all"
                [class.bg-primary-50]="activeTab === 'activity'"
                [class.text-primary-600]="activeTab === 'activity'">
          📅 Actividad Reciente
        </button>
      </div>
      
      <!-- Tab: Información Personal -->
      <div *ngIf="activeTab === 'info'" class="bg-white rounded-xl shadow-sm p-6">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-lg font-semibold text-gray-800">Información Personal</h2>
          <button (click)="toggleEditMode()" class="text-primary-600 text-sm hover:underline">
            {{ editMode ? 'Cancelar' : 'Editar' }}
          </button>
        </div>
        
        <form *ngIf="!editMode" class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="bg-gray-50 p-3 rounded-lg">
              <p class="text-xs text-gray-500">Nombre Completo</p>
              <p class="font-medium text-gray-800">{{ user?.fullName || 'No registrado' }}</p>
            </div>
            <div class="bg-gray-50 p-3 rounded-lg">
              <p class="text-xs text-gray-500">Email</p>
              <p class="font-medium text-gray-800">{{ user?.email || 'No registrado' }}</p>
            </div>
            <div class="bg-gray-50 p-3 rounded-lg">
              <p class="text-xs text-gray-500">Teléfono</p>
              <p class="font-medium text-gray-800">{{ user?.phone || 'No registrado' }}</p>
            </div>
            <div class="bg-gray-50 p-3 rounded-lg">
              <p class="text-xs text-gray-500">Fecha de Nacimiento</p>
              <p class="font-medium text-gray-800">{{ user?.birthDate ? (user.birthDate | date:'dd/MM/yyyy') : 'No registrada' }}</p>
            </div>
            <div class="bg-gray-50 p-3 rounded-lg">
              <p class="text-xs text-gray-500">Sexo</p>
              <p class="font-medium text-gray-800">{{ user?.sex === 'male' ? 'Masculino' : user?.sex === 'female' ? 'Femenino' : 'No registrado' }}</p>
            </div>
            <div class="bg-gray-50 p-3 rounded-lg">
              <p class="text-xs text-gray-500">País</p>
              <p class="font-medium text-gray-800">{{ user?.countryCode || 'No registrado' }}</p>
            </div>
          </div>
          <div class="bg-gray-50 p-3 rounded-lg">
            <p class="text-xs text-gray-500">Miembro desde</p>
            <p class="font-medium text-gray-800">{{ user?.createdAt | date:'dd/MM/yyyy' }}</p>
          </div>
        </form>
        
        <form *ngIf="editMode" [formGroup]="profileForm" (ngSubmit)="saveProfile()" class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="input-label">Nombre Completo</label>
              <input type="text" formControlName="fullName" class="input-field">
            </div>
            <div>
              <label class="input-label">Email</label>
              <input type="email" formControlName="email" class="input-field" readonly>
            </div>
            <div>
              <label class="input-label">Teléfono</label>
              <input type="tel" formControlName="phone" class="input-field">
            </div>
            <div>
              <label class="input-label">Fecha de Nacimiento</label>
              <input type="date" formControlName="birthDate" class="input-field">
            </div>
            <div>
              <label class="input-label">Sexo</label>
              <select formControlName="sex" class="input-field">
                <option value="">Seleccionar</option>
                <option value="male">Masculino</option>
                <option value="female">Femenino</option>
                <option value="other">Otro</option>
              </select>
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
          </div>
          <div class="flex justify-end space-x-3">
            <button type="button" (click)="toggleEditMode()" class="btn-outline">Cancelar</button>
            <button type="submit" class="btn-primary" [disabled]="profileForm.invalid || isSaving">
              {{ isSaving ? 'Guardando...' : 'Guardar Cambios' }}
            </button>
          </div>
        </form>
      </div>
      
      <!-- Tab: Estadísticas -->
      <div *ngIf="activeTab === 'stats'" class="bg-white rounded-xl shadow-sm p-6">
        <h2 class="text-lg font-semibold text-gray-800 mb-4">📊 Tus Estadísticas</h2>
        
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div class="bg-primary-50 p-3 rounded-lg text-center">
            <p class="text-2xl font-bold text-primary-600">{{ stats.daysActive || 0 }}</p>
            <p class="text-xs text-gray-600">Días Activo</p>
          </div>
          <div class="bg-blue-50 p-3 rounded-lg text-center">
            <p class="text-2xl font-bold text-blue-600">{{ stats.compliance || 0 }}%</p>
            <p class="text-xs text-gray-600">Cumplimiento</p>
          </div>
          <div class="bg-green-50 p-3 rounded-lg text-center">
            <p class="text-2xl font-bold text-green-600">{{ stats.mealsLogged || 0 }}</p>
            <p class="text-xs text-gray-600">Comidas Registradas</p>
          </div>
          <div class="bg-yellow-50 p-3 rounded-lg text-center">
            <p class="text-2xl font-bold text-yellow-600">{{ stats.totalWater || 0 }} L</p>
            <p class="text-xs text-gray-600">Agua Total</p>
          </div>
        </div>
        
        <div *ngIf="user?.role === 'patient'" class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 class="font-semibold text-gray-700 mb-2">Último Registro de Peso</h3>
            <div class="bg-gray-50 p-4 rounded-lg text-center">
              <p class="text-3xl font-bold text-primary-600">{{ stats.lastWeight || '—' }} kg</p>
              <p class="text-xs text-gray-500 mt-1">{{ stats.lastWeightDate | date:'dd/MM/yyyy' }}</p>
            </div>
          </div>
          <div>
            <h3 class="font-semibold text-gray-700 mb-2">IMC Actual</h3>
            <div class="bg-gray-50 p-4 rounded-lg text-center">
              <p class="text-3xl font-bold text-primary-600">{{ stats.currentBMI || '—' }}</p>
              <p class="text-xs text-gray-500 mt-1">{{ stats.bmiCategory || 'No calculado' }}</p>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Tab: Seguridad -->
      <div *ngIf="activeTab === 'security'" class="bg-white rounded-xl shadow-sm p-6">
        <h2 class="text-lg font-semibold text-gray-800 mb-4">🔒 Seguridad de la Cuenta</h2>
        
        <div class="space-y-4">
          <div class="border-b pb-4">
            <h3 class="font-medium text-gray-700 mb-2">Cambiar Contraseña</h3>
            <form [formGroup]="passwordForm" (ngSubmit)="changePassword()" class="space-y-3">
              <div>
                <label class="input-label">Contraseña Actual</label>
                <input type="password" formControlName="currentPassword" class="input-field">
              </div>
              <div>
                <label class="input-label">Nueva Contraseña</label>
                <input type="password" formControlName="newPassword" class="input-field">
              </div>
              <div>
                <label class="input-label">Confirmar Nueva Contraseña</label>
                <input type="password" formControlName="confirmPassword" class="input-field">
              </div>
              <button type="submit" class="btn-primary" [disabled]="passwordForm.invalid || isChangingPassword">
                {{ isChangingPassword ? 'Actualizando...' : 'Actualizar Contraseña' }}
              </button>
            </form>
          </div>
          
          <div>
            <h3 class="font-medium text-gray-700 mb-2">Sesiones Activas</h3>
            <div class="space-y-2">
              <div *ngFor="let session of sessions" class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div>
                  <p class="text-sm font-medium">{{ session.device || 'Dispositivo desconocido' }}</p>
                  <p class="text-xs text-gray-500">Último acceso: {{ session.lastActive | date:'dd/MM/yyyy HH:mm' }}</p>
                </div>
                <button (click)="revokeSession(session.id)" class="text-red-500 text-sm">Cerrar</button>
              </div>
              <div *ngIf="sessions.length === 0" class="text-center text-gray-400 py-4">
                No hay sesiones activas
              </div>
            </div>
          </div>
          
          <div class="pt-4 border-t">
            <button (click)="logoutAllDevices()" class="btn-danger w-full">Cerrar sesión en todos los dispositivos</button>
          </div>
        </div>
      </div>
      
      <!-- Tab: Actividad Reciente -->
      <div *ngIf="activeTab === 'activity'" class="bg-white rounded-xl shadow-sm p-6">
        <h2 class="text-lg font-semibold text-gray-800 mb-4">📅 Actividad Reciente</h2>
        
        <div *ngIf="activities.length === 0" class="text-center py-8 text-gray-400">
          No hay actividad reciente
        </div>
        
        <div class="space-y-3">
          <div *ngFor="let activity of activities" class="flex items-start space-x-3 p-3 border-b last:border-0">
            <div class="w-10 h-10 rounded-full flex items-center justify-center" [class.bg-green-100]="activity.type === 'meal'" [class.bg-blue-100]="activity.type === 'water'" [class.bg-purple-100]="activity.type === 'weight'" [class.bg-yellow-100]="activity.type === 'login'">
              <span>{{ activity.icon }}</span>
            </div>
            <div class="flex-1">
              <p class="text-sm font-medium">{{ activity.description }}</p>
              <p class="text-xs text-gray-400">{{ activity.date | date:'dd/MM/yyyy HH:mm' }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ProfileComponent implements OnInit {
  private fb = inject(FormBuilder);
  private apiService = inject(ApiService);
  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);
  
  user: any = null;
  activeTab: 'info' | 'stats' | 'security' | 'activity' = 'info';
  editMode = false;
  isSaving = false;
  isChangingPassword = false;
  
  profileForm: FormGroup;
  passwordForm: FormGroup;
  
  stats = {
    daysActive: 0,
    compliance: 0,
    mealsLogged: 0,
    totalWater: 0,
    lastWeight: null,
    lastWeightDate: null,
    currentBMI: null,
    bmiCategory: null
  };
  
  sessions: any[] = [];
  activities: any[] = [];
  
  constructor() {
    this.profileForm = this.fb.group({
      fullName: ['', Validators.required],
      email: [{ value: '', disabled: true }],
      phone: [''],
      birthDate: [''],
      sex: [''],
      countryCode: ['ES']
    });
    
    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });
  }
  
  passwordMatchValidator(group: FormGroup): any {
    const password = group.get('newPassword')?.value;
    const confirm = group.get('confirmPassword')?.value;
    return password === confirm ? null : { mismatch: true };
  }
  
  ngOnInit(): void {
    this.loadUserData();
    this.loadStats();
    this.loadSessions();
    this.loadActivities();
  }
  
  loadUserData(): void {
    this.apiService.getCurrentUser().subscribe({
      next: (res) => {
        if (res.success) {
          this.user = res.data;
          this.profileForm.patchValue({
            fullName: this.user.fullName,
            email: this.user.email,
            phone: this.user.phone || '',
            birthDate: this.user.birthDate ? new Date(this.user.birthDate).toISOString().split('T')[0] : '',
            sex: this.user.sex || '',
            countryCode: this.user.countryCode || 'ES'
          });
        }
      }
    });
  }
  
  loadStats(): void {
    const userId = this.authService.getUserId();
    
    this.apiService.get(`/profile/stats/${userId}`).subscribe({
      next: (res) => {
        if (res.success) {
          // this.stats = { ...this.stats, ...res.data };--revisar esta linea
        }
      }
    });
  }
  
  loadSessions(): void {
    this.apiService.get('/auth/sessions').subscribe({
      next: (res) => {
        // if (res.success) this.sessions = res.data || [];--revisar esta linea
      }
    });
  }
  
  loadActivities(): void {
    const userId = this.authService.getUserId();
    
    this.apiService.get(`/profile/activities/${userId}`).subscribe({
      next: (res) => {
        if (res.success) {
          // this.activities = (res.data || []).map((a: any) => ({
          //   ...a,
          //   icon: a.type === 'meal' ? '🍽️' : a.type === 'water' ? '💧' : a.type === 'weight' ? '⚖️' : a.type === 'login' ? '🔑' : '📝'
          // }));--revisar esta linea
        }
      }
    });
  }
  
  toggleEditMode(): void {
    this.editMode = !this.editMode;
    if (!this.editMode) {
      // Resetear formulario
      this.profileForm.patchValue({
        fullName: this.user?.fullName,
        phone: this.user?.phone || '',
        birthDate: this.user?.birthDate ? new Date(this.user.birthDate).toISOString().split('T')[0] : '',
        sex: this.user?.sex || '',
        countryCode: this.user?.countryCode || 'ES'
      });
    }
  }
  
  saveProfile(): void {
    if (this.profileForm.invalid) return;
    
    this.isSaving = true;
    const formData = { ...this.profileForm.value };
    delete formData.email; // No permitir cambiar email
    
    // this.apiService.updateProfile(formData).subscribe({
    //   next: (res) => {
    //     if (res.success) {
    //       this.user = { ...this.user, ...formData };
    //       this.authService.setCurrentUser(this.user);
    //       this.notificationService.showSuccess('Perfil actualizado');
    //       this.editMode = false;
    //     }
    //     this.isSaving = false;
    //   },
    //   error: () => {
    //     this.isSaving = false;
    //     this.notificationService.showError('Error al actualizar perfil');
    //   }
    // });
  }
  
  changePassword(): void {
    if (this.passwordForm.invalid) return;
    
    this.isChangingPassword = true;
    // this.apiService.changePassword(
    //   this.passwordForm.value.currentPassword,
    //   this.passwordForm.value.newPassword
    // ).subscribe({
    //   next: () => {
    //     this.notificationService.showSuccess('Contraseña actualizada');
    //     this.passwordForm.reset();
    //     this.isChangingPassword = false;
    //   },
    //   error: () => {
    //     this.isChangingPassword = false;
    //     this.notificationService.showError('Error al cambiar contraseña');
    //   }
    // });
  }
  
  changePhoto(): void {
    // Implementar cambio de foto de perfil
    this.notificationService.showInfo('Funcionalidad en desarrollo');
  }
  
  revokeSession(sessionId: string): void {
    this.apiService.delete(`/auth/sessions/${sessionId}`).subscribe({
      next: () => {
        this.notificationService.showSuccess('Sesión cerrada');
        this.loadSessions();
      }
    });
  }
  
  logoutAllDevices(): void {
    if (confirm('¿Cerrar sesión en todos los dispositivos? Deberás volver a iniciar sesión.')) {
      this.apiService.post('/auth/logout-all').subscribe({
        next: () => {
          this.notificationService.showSuccess('Sesión cerrada en todos los dispositivos');
          this.authService.logout();
        }
      });
    }
  }
}