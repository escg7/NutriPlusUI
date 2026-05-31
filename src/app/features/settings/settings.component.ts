// src/app/features/settings/settings.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { NotificationService } from '../../core/services/notification.service';
import { ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <h1 class="text-2xl font-bold text-gray-800 dark:text-white">⚙️ Configuración</h1>
      
      <!-- Apariencia -->
      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
        <h2 class="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
          <span class="text-2xl mr-2">🎨</span> Apariencia
        </h2>
        
        <div class="space-y-4">
          <div>
            <label class="input-label">Tema</label>
            <div class="flex gap-2">
              <button (click)="setTheme('light')" 
                      class="flex-1 py-2 px-4 rounded-lg border dark:border-gray-600 transition-all"
                      [class.bg-primary-500]="currentTheme === 'light'"
                      [class.text-white]="currentTheme === 'light'"
                      [class.text-gray-700]="currentTheme !== 'light'">
                ☀️ Claro
              </button>
              <button (click)="setTheme('dark')" 
                      class="flex-1 py-2 px-4 rounded-lg border dark:border-gray-600 transition-all"
                      [class.bg-primary-500]="currentTheme === 'dark'"
                      [class.text-white]="currentTheme === 'dark'"
                      [class.text-gray-700]="currentTheme !== 'dark'">
                🌙 Oscuro
              </button>
            </div>
          </div>
          
          <div>
            <label class="input-label">Color principal</label>
            <div class="flex gap-3 flex-wrap">
              <button (click)="setColorScheme('primary')" 
                      class="w-10 h-10 rounded-full bg-green-500 border-2 transition-transform hover:scale-110"
                      [class.border-gray-400]="currentColorScheme === 'primary'"
                      [class.border-transparent]="currentColorScheme !== 'primary'">
              </button>
              <button (click)="setColorScheme('blue')" 
                      class="w-10 h-10 rounded-full bg-blue-500 border-2 transition-transform hover:scale-110"
                      [class.border-gray-400]="currentColorScheme === 'blue'"
                      [class.border-transparent]="currentColorScheme !== 'blue'">
              </button>
              <button (click)="setColorScheme('purple')" 
                      class="w-10 h-10 rounded-full bg-purple-500 border-2 transition-transform hover:scale-110"
                      [class.border-gray-400]="currentColorScheme === 'purple'"
                      [class.border-transparent]="currentColorScheme !== 'purple'">
              </button>
              <button (click)="setColorScheme('orange')" 
                      class="w-10 h-10 rounded-full bg-orange-500 border-2 transition-transform hover:scale-110"
                      [class.border-gray-400]="currentColorScheme === 'orange'"
                      [class.border-transparent]="currentColorScheme !== 'orange'">
              </button>
            </div>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="input-label">Idioma</label>
              <select [(ngModel)]="preferences.language" class="input-field" (change)="savePreferences()">
                <option value="es">🇪🇸 Español</option>
                <option value="en">🇬🇧 English</option>
              </select>
            </div>
            <div>
              <label class="input-label">Unidades de Medida</label>
              <select [(ngModel)]="preferences.units" class="input-field" (change)="savePreferences()">
                <option value="metric">📏 Métrico (kg, cm, L)</option>
                <option value="imperial">📐 Imperial (lb, in, oz)</option>
              </select>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Preferencias de Notificación -->
      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
        <h2 class="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
          <span class="text-2xl mr-2">🔔</span> Notificaciones
        </h2>
        
        <div class="space-y-3">
          <label class="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg cursor-pointer">
            <div>
              <p class="font-medium">Notificaciones Push</p>
              <p class="text-xs text-gray-500 dark:text-gray-400">Recibe alertas en tu dispositivo</p>
            </div>
            <div class="relative">
              <input type="checkbox" [(ngModel)]="preferences.pushEnabled" class="sr-only peer" (change)="savePreferences()">
              <div class="w-11 h-6 bg-gray-300 rounded-full peer-checked:bg-primary-600 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
            </div>
          </label>
          
          <label class="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg cursor-pointer">
            <div>
              <p class="font-medium">Recordatorios de Comidas</p>
              <p class="text-xs text-gray-500 dark:text-gray-400">Recibe recordatorios para tus comidas</p>
            </div>
            <div class="relative">
              <input type="checkbox" [(ngModel)]="preferences.mealReminders" class="sr-only peer" (change)="savePreferences()">
              <div class="w-11 h-6 bg-gray-300 rounded-full peer-checked:bg-primary-600 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
            </div>
          </label>
          
          <label class="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg cursor-pointer">
            <div>
              <p class="font-medium">Recordatorios de Agua</p>
              <p class="text-xs text-gray-500 dark:text-gray-400">Recibe recordatorios para hidratarte</p>
            </div>
            <div class="relative">
              <input type="checkbox" [(ngModel)]="preferences.waterReminders" class="sr-only peer" (change)="savePreferences()">
              <div class="w-11 h-6 bg-gray-300 rounded-full peer-checked:bg-primary-600 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
            </div>
          </label>
          
          <label class="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg cursor-pointer">
            <div>
              <p class="font-medium">Reporte Semanal</p>
              <p class="text-xs text-gray-500 dark:text-gray-400">Recibe un resumen semanal por email</p>
            </div>
            <div class="relative">
              <input type="checkbox" [(ngModel)]="preferences.weeklyReport" class="sr-only peer" (change)="savePreferences()">
              <div class="w-11 h-6 bg-gray-300 rounded-full peer-checked:bg-primary-600 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
            </div>
          </label>
        </div>
      </div>
      
      <!-- Horarios de Comidas -->
      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
        <h2 class="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
          <span class="text-2xl mr-2">⏰</span> Horarios de Comidas
        </h2>
        
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          <div>
            <label class="input-label">Desayuno</label>
            <select [(ngModel)]="mealTimes.breakfast" class="input-field" (change)="saveMealTimes()">
              <option *ngFor="let time of timeSlots" [value]="time">{{ time }}</option>
            </select>
          </div>
          <div>
            <label class="input-label">Media Mañana</label>
            <select [(ngModel)]="mealTimes.morningSnack" class="input-field" (change)="saveMealTimes()">
              <option *ngFor="let time of timeSlots" [value]="time">{{ time }}</option>
            </select>
          </div>
          <div>
            <label class="input-label">Almuerzo</label>
            <select [(ngModel)]="mealTimes.lunch" class="input-field" (change)="saveMealTimes()">
              <option *ngFor="let time of timeSlots" [value]="time">{{ time }}</option>
            </select>
          </div>
          <div>
            <label class="input-label">Merienda</label>
            <select [(ngModel)]="mealTimes.afternoonSnack" class="input-field" (change)="saveMealTimes()">
              <option *ngFor="let time of timeSlots" [value]="time">{{ time }}</option>
            </select>
          </div>
          <div>
            <label class="input-label">Cena</label>
            <select [(ngModel)]="mealTimes.dinner" class="input-field" (change)="saveMealTimes()">
              <option *ngFor="let time of timeSlots" [value]="time">{{ time }}</option>
            </select>
          </div>
        </div>
        <p class="text-xs text-gray-500 dark:text-gray-400 mt-3">💡 Los horarios se adaptan según tu ubicación</p>
      </div>
      
      <!-- Preferencias Alimenticias -->
      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
        <h2 class="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
          <span class="text-2xl mr-2">🥗</span> Preferencias Alimenticias
        </h2>
        
        <div class="space-y-3">
          <div>
            <label class="input-label">Tipo de Dieta</label>
            <select [(ngModel)]="preferences.dietType" class="input-field" (change)="savePreferences()">
              <option value="omnivore">🍖 Omnívoro</option>
              <option value="vegetarian">🥬 Vegetariano</option>
              <option value="vegan">🌱 Vegano</option>
              <option value="keto">🥑 Keto</option>
              <option value="paleo">🍗 Paleo</option>
            </select>
          </div>
          
          <div>
            <label class="input-label">Alergias e Intolerancias</label>
            <div class="flex flex-wrap gap-2 mb-2">
              <span *ngFor="let allergy of preferences.allergies" 
                    class="bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 px-2 py-1 rounded-full text-xs flex items-center">
                {{ allergy }}
                <button (click)="removeAllergy(allergy)" class="ml-1 text-red-500 hover:text-red-700">×</button>
              </span>
            </div>
            <div class="flex gap-2">
              <input type="text" [(ngModel)]="newAllergy" 
                     placeholder="Ej: Lactosa, Gluten, Frutos secos..." 
                     class="input-field flex-1">
              <button (click)="addAllergy()" class="btn-primary">Agregar</button>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Datos y Privacidad -->
      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
        <h2 class="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
          <span class="text-2xl mr-2">🔐</span> Datos y Privacidad
        </h2>
        
        <div class="space-y-3">
          <button (click)="exportData()" class="btn-outline w-full flex items-center justify-center space-x-2">
            📥 Exportar mis datos
          </button>
          
          <button (click)="deleteAccount()" class="btn-danger w-full flex items-center justify-center space-x-2">
            🗑️ Eliminar mi cuenta
          </button>
        </div>
      </div>
      
      <!-- Acerca de -->
      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 text-center">
        <p class="text-sm text-gray-500 dark:text-gray-400">Versión 1.0.0</p>
        <p class="text-xs text-gray-400 dark:text-gray-500 mt-1">© 2024 NutriPlus - Nutrición Personalizada</p>
      </div>
    </div>
  `
})
export class SettingsComponent implements OnInit {
  private apiService = inject(ApiService);
  private notificationService = inject(NotificationService);
  private themeService = inject(ThemeService);
  
  // Propiedades para el tema
  currentTheme: string = 'light';
  currentColorScheme: string = 'primary';
  
  preferences = {
    pushEnabled: true,
    mealReminders: true,
    waterReminders: true,
    weeklyReport: false,
    language: 'es',
    units: 'metric',
    dietType: 'omnivore',
    allergies: [] as string[]
  };
  
  mealTimes = {
    breakfast: '08:00',
    morningSnack: '10:30',
    lunch: '14:00',
    afternoonSnack: '17:00',
    dinner: '20:00'
  };
  
  timeSlots: string[] = [];
  newAllergy = '';
  
  ngOnInit(): void {
    this.generateTimeSlots();
    this.loadSettings();
    this.loadTheme();
  }
  
  generateTimeSlots(): void {
    for (let h = 6; h <= 22; h++) {
      for (let m = 0; m < 60; m += 30) {
        this.timeSlots.push(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`);
      }
    }
  }
  
  loadTheme(): void {
    this.themeService.theme$.subscribe(theme => {
      this.currentTheme = theme;
    });
    this.themeService.colorScheme$.subscribe(scheme => {
      this.currentColorScheme = scheme;
    });
  }
  
  setTheme(theme: string): void {
    this.themeService.setTheme(theme as any);
  }
  
  setColorScheme(scheme: string): void {
    this.themeService.setColorScheme(scheme as any);
  }
  
  loadSettings(): void {
    // Cargar preferencias guardadas desde localStorage
    const savedPrefs = localStorage.getItem('userPreferences');
    if (savedPrefs) {
      try {
        const prefs = JSON.parse(savedPrefs);
        this.preferences = { ...this.preferences, ...prefs };
      } catch (e) {
        console.error('Error loading preferences', e);
      }
    }
    
    // Cargar horarios guardados desde localStorage
    const savedMealTimes = localStorage.getItem('mealTimes');
    if (savedMealTimes) {
      try {
        this.mealTimes = { ...this.mealTimes, ...JSON.parse(savedMealTimes) };
      } catch (e) {
        console.error('Error loading meal times', e);
      }
    }
  }
  
  savePreferencesToLocal(): void {
    localStorage.setItem('userPreferences', JSON.stringify(this.preferences));
    localStorage.setItem('mealTimes', JSON.stringify(this.mealTimes));
  }
  
  savePreferences(): void {
    this.savePreferencesToLocal();
    this.notificationService.showSuccess('Preferencias guardadas');
    
    // Opcional: intentar guardar en el backend
    this.apiService.put('/settings', { preferences: this.preferences }).subscribe({
      next: () => console.log('Preferences saved to server'),
      error: () => console.log('Server save failed, but local save succeeded')
    });
  }
  
  saveMealTimes(): void {
    localStorage.setItem('mealTimes', JSON.stringify(this.mealTimes));
    this.notificationService.showSuccess('Horarios guardados');
    
    // Opcional: intentar guardar en el backend
    this.apiService.put('/settings/meal-times', { mealTimes: this.mealTimes }).subscribe({
      next: () => console.log('Meal times saved to server'),
      error: () => console.log('Server save failed, but local save succeeded')
    });
  }
  
  addAllergy(): void {
    if (this.newAllergy.trim() && !this.preferences.allergies.includes(this.newAllergy.trim())) {
      this.preferences.allergies.push(this.newAllergy.trim());
      this.newAllergy = '';
      this.savePreferences();
    }
  }
  
  removeAllergy(allergy: string): void {
    this.preferences.allergies = this.preferences.allergies.filter(a => a !== allergy);
    this.savePreferences();
  }
  
  exportData(): void {
    const exportData = {
      preferences: this.preferences,
      mealTimes: this.mealTimes,
      exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = window.URL.createObjectURL(dataBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nutriplus_configuracion_${Date.now()}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
    this.notificationService.showSuccess('Datos exportados');
  }
  
  deleteAccount(): void {
    if (confirm('¿Estás seguro? Esta acción es irreversible. Todos tus datos serán eliminados.')) {
      this.apiService.delete('/user/account').subscribe({
        next: () => {
          this.notificationService.showSuccess('Cuenta eliminada');
          localStorage.clear();
          window.location.href = '/login';
        },
        error: () => this.notificationService.showError('Error al eliminar cuenta')
      });
    }
  }
}





// // src/app/features/settings/settings.component.ts
// import { Component, OnInit, inject } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { FormsModule } from '@angular/forms';
// import { ApiService } from '../../core/services/api.service';
// import { NotificationService } from '../../core/services/notification.service';
// // import { PwaService } from '../../core/services/pwa.service';

// @Component({
//   selector: 'app-settings',
//   standalone: true,
//   imports: [CommonModule, FormsModule],
//   template: `
//     <div class="max-w-3xl mx-auto space-y-6">
//       <h1 class="text-2xl font-bold text-gray-800">⚙️ Configuración</h1>
      
//       <!-- Preferencias de Notificación -->
//       <div class="bg-white rounded-xl shadow-sm p-6">
//         <h2 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
//           <span class="text-2xl mr-2">🔔</span> Notificaciones
//         </h2>
        
//         <div class="space-y-3">
//           <label class="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer">
//             <div>
//               <p class="font-medium">Notificaciones Push</p>
//               <p class="text-xs text-gray-500">Recibe alertas en tu dispositivo</p>
//             </div>
//             <div class="relative">
//               <input type="checkbox" [(ngModel)]="preferences.pushEnabled" class="sr-only peer" (change)="savePreferences()">
//               <div class="w-11 h-6 bg-gray-300 rounded-full peer-checked:bg-primary-600 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
//             </div>
//           </label>
          
//           <label class="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer">
//             <div>
//               <p class="font-medium">Recordatorios de Comidas</p>
//               <p class="text-xs text-gray-500">Recibe recordatorios para tus comidas</p>
//             </div>
//             <div class="relative">
//               <input type="checkbox" [(ngModel)]="preferences.mealReminders" class="sr-only peer" (change)="savePreferences()">
//               <div class="w-11 h-6 bg-gray-300 rounded-full peer-checked:bg-primary-600 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
//             </div>
//           </label>
          
//           <label class="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer">
//             <div>
//               <p class="font-medium">Recordatorios de Agua</p>
//               <p class="text-xs text-gray-500">Recibe recordatorios para hidratarte</p>
//             </div>
//             <div class="relative">
//               <input type="checkbox" [(ngModel)]="preferences.waterReminders" class="sr-only peer" (change)="savePreferences()">
//               <div class="w-11 h-6 bg-gray-300 rounded-full peer-checked:bg-primary-600 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
//             </div>
//           </label>
          
//           <label class="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer">
//             <div>
//               <p class="font-medium">Reporte Semanal</p>
//               <p class="text-xs text-gray-500">Recibe un resumen semanal por email</p>
//             </div>
//             <div class="relative">
//               <input type="checkbox" [(ngModel)]="preferences.weeklyReport" class="sr-only peer" (change)="savePreferences()">
//               <div class="w-11 h-6 bg-gray-300 rounded-full peer-checked:bg-primary-600 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
//             </div>
//           </label>
//         </div>
//       </div>
      
//       <!-- Horarios de Comidas (país específico) -->
//       <div class="bg-white rounded-xl shadow-sm p-6">
//         <h2 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
//           <span class="text-2xl mr-2">⏰</span> Horarios de Comidas
//         </h2>
        
//         <div class="space-y-3">
//           <div class="grid grid-cols-2 gap-3">
//             <div>
//               <label class="input-label">Desayuno</label>
//               <select [(ngModel)]="mealTimes.breakfast" class="input-field" (change)="saveMealTimes()">
//                 <option *ngFor="let time of timeSlots" [value]="time">{{ time }}</option>
//               </select>
//             </div>
//             <div>
//               <label class="input-label">Media Mañana</label>
//               <select [(ngModel)]="mealTimes.morningSnack" class="input-field" (change)="saveMealTimes()">
//                 <option *ngFor="let time of timeSlots" [value]="time">{{ time }}</option>
//               </select>
//             </div>
//             <div>
//               <label class="input-label">Almuerzo</label>
//               <select [(ngModel)]="mealTimes.lunch" class="input-field" (change)="saveMealTimes()">
//                 <option *ngFor="let time of timeSlots" [value]="time">{{ time }}</option>
//               </select>
//             </div>
//             <div>
//               <label class="input-label">Merienda</label>
//               <select [(ngModel)]="mealTimes.afternoonSnack" class="input-field" (change)="saveMealTimes()">
//                 <option *ngFor="let time of timeSlots" [value]="time">{{ time }}</option>
//               </select>
//             </div>
//             <div>
//               <label class="input-label">Cena</label>
//               <select [(ngModel)]="mealTimes.dinner" class="input-field" (change)="saveMealTimes()">
//                 <option *ngFor="let time of timeSlots" [value]="time">{{ time }}</option>
//               </select>
//             </div>
//           </div>
//           <p class="text-xs text-gray-500 mt-2">💡 Los horarios se adaptan según tu ubicación</p>
//         </div>
//       </div>
      
//       <!-- Preferencias de Visualización -->
//       <div class="bg-white rounded-xl shadow-sm p-6">
//         <h2 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
//           <span class="text-2xl mr-2">🎨</span> Apariencia
//         </h2>
        
//         <div class="space-y-3">
//           <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
//             <div>
//               <label class="input-label">Tema</label>
//               <select [(ngModel)]="preferences.theme" class="input-field" (change)="savePreferences()">
//                 <option value="light">☀️ Claro</option>
//                 <option value="dark">🌙 Oscuro</option>
//                 <option value="system">🖥️ Sistema</option>
//               </select>
//             </div>
//             <div>
//               <label class="input-label">Idioma</label>
//               <select [(ngModel)]="preferences.language" class="input-field" (change)="savePreferences()">
//                 <option value="es">🇪🇸 Español</option>
//                 <option value="en">🇬🇧 English</option>
//               </select>
//             </div>
//           </div>
          
//           <div>
//             <label class="input-label">Unidades de Medida</label>
//             <select [(ngModel)]="preferences.units" class="input-field" (change)="savePreferences()">
//               <option value="metric">📏 Métrico (kg, cm, L)</option>
//               <option value="imperial">📐 Imperial (lb, in, oz)</option>
//             </select>
//           </div>
//         </div>
//       </div>
      
//       <!-- Instalación PWA 
//       <div *ngIf="pwaService.canInstall()" class="bg-white rounded-xl shadow-sm p-6">
//         <h2 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
//           <span class="text-2xl mr-2">📱</span> Instalar App
//         </h2>
//         <p class="text-sm text-gray-600 mb-3">Instala NutriPlus en tu dispositivo para acceso rápido</p>
//         <button (click)="installPwa()" class="btn-primary">
//           Instalar Aplicación
//         </button>
//       </div>-->
      
//       <!-- Unidades Predeterminadas -->
//       <div class="bg-white rounded-xl shadow-sm p-6">
//         <h2 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
//           <span class="text-2xl mr-2">🥗</span> Preferencias Alimenticias
//         </h2>
        
//         <div class="space-y-3">
//           <div>
//             <label class="input-label">Tipo de Dieta</label>
//             <select [(ngModel)]="preferences.dietType" class="input-field" (change)="savePreferences()">
//               <option value="omnivore">🍖 Omnívoro</option>
//               <option value="vegetarian">🥬 Vegetariano</option>
//               <option value="vegan">🌱 Vegano</option>
//               <option value="keto">🥑 Keto</option>
//               <option value="paleo">🍗 Paleo</option>
//             </select>
//           </div>
          
//           <div>
//             <label class="input-label">Alergias e Intolerancias</label>
//             <div class="flex flex-wrap gap-2 mb-2">
//               <span *ngFor="let allergy of preferences.allergies" class="bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs flex items-center">
//                 {{ allergy }}
//                 <button (click)="removeAllergy(allergy)" class="ml-1 text-red-500">×</button>
//               </span>
//             </div>
//             <div class="flex gap-2">
//               <input type="text" [(ngModel)]="newAllergy" placeholder="Ej: Lactosa, Gluten, Frutos secos..." class="input-field flex-1">
//               <button (click)="addAllergy()" class="btn-primary">Agregar</button>
//             </div>
//           </div>
//         </div>
//       </div>
      
//       <!-- Datos y Privacidad -->
//       <div class="bg-white rounded-xl shadow-sm p-6">
//         <h2 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
//           <span class="text-2xl mr-2">🔐</span> Datos y Privacidad
//         </h2>
        
//         <div class="space-y-3">
//           <button (click)="exportData()" class="btn-outline w-full flex items-center justify-center space-x-2">
//             <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
//             </svg>
//             <span>Exportar mis datos</span>
//           </button>
          
//           <button (click)="deleteAccount()" class="btn-danger w-full flex items-center justify-center space-x-2">
//             <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
//             </svg>
//             <span>Eliminar mi cuenta</span>
//           </button>
//         </div>
//       </div>
      
//       <!-- Acerca de -->
//       <div class="bg-white rounded-xl shadow-sm p-6 text-center">
//         <p class="text-sm text-gray-500">Versión 1.0.0</p>
//         <p class="text-xs text-gray-400 mt-1">© 2024 NutriPlus - Nutrición Personalizada</p>
//       </div>
//     </div>
//   `
// })
// export class SettingsComponent implements OnInit {
//   private apiService = inject(ApiService);
//   private notificationService = inject(NotificationService);
// //   pwaService = inject(PwaService);
  
//   preferences = {
//     pushEnabled: true,
//     mealReminders: true,
//     waterReminders: true,
//     weeklyReport: false,
//     theme: 'light',
//     language: 'es',
//     units: 'metric',
//     dietType: 'omnivore',
//     allergies: [] as string[]
//   };
  
//   mealTimes = {
//     breakfast: '08:00',
//     morningSnack: '10:30',
//     lunch: '14:00',
//     afternoonSnack: '17:00',
//     dinner: '20:00'
//   };
  
//   timeSlots: string[] = [];
//   newAllergy = '';
  
//   ngOnInit(): void {
//     this.generateTimeSlots();
//     this.loadSettings();
//   }
  
//   generateTimeSlots(): void {
//     for (let h = 6; h <= 22; h++) {
//       for (let m = 0; m < 60; m += 30) {
//         this.timeSlots.push(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`);
//       }
//     }
//   }
  
//   loadSettings(): void {
//     this.apiService.get('/settings').subscribe({
//       next: (res) => {
//         if (res.success) {
//         //   this.preferences = { ...this.preferences, ...res.data.preferences };--revisar estas lineas
//         //   this.mealTimes = { ...this.mealTimes, ...res.data.mealTimes };
//         }
//       }
//     });
//   }
  
//   savePreferences(): void {
//     this.apiService.put('/settings', { preferences: this.preferences }).subscribe({
//       next: () => this.notificationService.showSuccess('Preferencias guardadas'),
//       error: () => this.notificationService.showError('Error al guardar')
//     });
//   }
  
//   saveMealTimes(): void {
//     this.apiService.put('/settings/meal-times', { mealTimes: this.mealTimes }).subscribe({
//       next: () => this.notificationService.showSuccess('Horarios guardados'),
//       error: () => this.notificationService.showError('Error al guardar')
//     });
//   }
  
//   addAllergy(): void {
//     if (this.newAllergy.trim() && !this.preferences.allergies.includes(this.newAllergy.trim())) {
//       this.preferences.allergies.push(this.newAllergy.trim());
//       this.newAllergy = '';
//       this.savePreferences();
//     }
//   }
  
//   removeAllergy(allergy: string): void {
//     this.preferences.allergies = this.preferences.allergies.filter(a => a !== allergy);
//     this.savePreferences();
//   }
  
//   installPwa(): void {
//     // this.pwaService.installPwa().then(success => {
//     //   if (success) {
//     //     this.notificationService.showSuccess('App instalada correctamente');
//     //   }
//     // });
//   }
  
//   exportData(): void {
//     this.apiService.downloadFile('/user/export-data').subscribe({
//       next: (blob) => {
//         const url = window.URL.createObjectURL(blob);
//         const a = document.createElement('a');
//         a.href = url;
//         a.download = `nutriplus_datos_${Date.now()}.json`;
//         a.click();
//         window.URL.revokeObjectURL(url);
//         this.notificationService.showSuccess('Datos exportados');
//       },
//       error: () => this.notificationService.showError('Error al exportar')
//     });
//   }
  
//   deleteAccount(): void {
//     if (confirm('¿Estás seguro? Esta acción es irreversible. Todos tus datos serán eliminados.')) {
//       this.apiService.delete('/user/account').subscribe({
//         next: () => {
//           this.notificationService.showSuccess('Cuenta eliminada');
//           localStorage.clear();
//           window.location.href = '/login';
//         },
//         error: () => this.notificationService.showError('Error al eliminar cuenta')
//       });
//     }
//   }
// }