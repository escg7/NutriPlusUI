import { Component, OnInit, OnDestroy, inject, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { GeolocationService } from '../../core/services/geolocation.service';
import { NotificationService } from '../../core/services/notification.service';

Chart.register(...registerables);

// Interfaces
interface Totals {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  water: number;
}

interface Comparison {
  compliancePercentage: number;
}

interface MealItem {
  foodName: string;
  portion: string;
  grams: number;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  time?: string;
}

interface DailyData {
  totals?: Totals;
  comparison?: Comparison;
  meals?: {
    breakfast?: MealItem[];
    morningSnack?: MealItem[];
    lunch?: MealItem[];
    afternoonSnack?: MealItem[];
    dinner?: MealItem[];
  };
}

interface MacroGoal {
  target: number;
  percentage?: number;
}

interface MacroGoals {
  calories: MacroGoal;
  protein: MacroGoal;
  carbs: MacroGoal;
  fats: MacroGoal;
}

interface ActivityGoals {
  steps: number;
  activeMinutes: number;
}

interface GoalsData {
  macroGoals?: MacroGoals;
  waterGoal?: number;
  activityGoals?: ActivityGoals;
}

interface ClinicalRecord {
  recordDate: string;
  anthropometry: {
    weight: number;
    height: number;
  };
}

@Component({
  selector: 'app-patient-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="space-y-6 animate-fade-in">
      <!-- Welcome Section -->
      <div class="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-6 text-white relative overflow-hidden">
        <div class="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32"></div>
        <div class="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full -ml-24 -mb-24"></div>
        
        <div class="relative z-10">
          <div class="flex justify-between items-start">
            <div>
              <h1 class="text-2xl font-bold mb-2 animate-slide-up">
                ¡Bienvenido, {{ user?.fullName?.split(' ')[0] || 'Usuario' }}! 👋
              </h1>
              <p class="text-primary-100 animate-slide-up">
                Hoy es {{ today | date:'EEEE, d MMMM' }}
              </p>
              <div class="mt-4 flex flex-wrap items-center gap-2 text-sm">
                <span class="bg-white/20 px-3 py-1 rounded-full flex items-center gap-1">
                  📍 {{ location?.country || 'España' }}
                </span>
                <span class="bg-white/20 px-3 py-1 rounded-full flex items-center gap-1">
                  🕐 {{ getLocalTime() }}
                </span>
                <span class="bg-white/20 px-3 py-1 rounded-full flex items-center gap-1">
                  🔥 Racha: {{ streakDays }} días
                </span>
              </div>
            </div>
            <div class="text-right animate-fade-in">
              <div class="bg-white/20 rounded-xl p-3 text-center backdrop-blur-sm">
                <div class="relative inline-block">
                  <svg class="w-16 h-16 transform -rotate-90">
                    <circle cx="32" cy="32" r="28" stroke="rgba(255,255,255,0.2)" stroke-width="4" fill="none"/>
                    <circle cx="32" cy="32" r="28" stroke="white" stroke-width="4" fill="none"
                            stroke-dasharray="175.9" [attr.stroke-dashoffset]="175.9 - (175.9 * (todayCompliance / 100))"
                            class="transition-all duration-1000 ease-out"/>
                  </svg>
                  <span class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-xl font-bold">
                    {{ todayCompliance || 0 }}%
                  </span>
                </div>
                <p class="text-xs text-primary-100 mt-1">Cumplimiento hoy</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Stats Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="card p-4 hover:scale-105 transition-all duration-300 cursor-pointer group" (click)="showDetail('calories')">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500 text-sm">Calorías Hoy</p>
              <p class="text-2xl font-bold text-primary-600 group-hover:text-primary-700 transition">
                {{ todayTotals.calories || 0 }}
                <span class="text-sm font-normal text-gray-400">/ {{ dailyGoalCalories || 2000 }} kcal</span>
              </p>
            </div>
            <div class="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center group-hover:bg-primary-200 transition">
              <span class="text-2xl">🔥</span>
            </div>
          </div>
          <div class="mt-2">
            <div class="flex justify-between text-xs text-gray-500 mb-1">
              <span>Progreso</span>
              <span>{{ getCaloriePercentage() }}%</span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div class="bg-primary-500 rounded-full h-2 transition-all duration-700 ease-out" 
                   [style.width.%]="getCaloriePercentage()"></div>
            </div>
          </div>
        </div>
        
        <div class="card p-4 hover:scale-105 transition-all duration-300 cursor-pointer group" (click)="showDetail('protein')">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500 text-sm">Proteínas</p>
              <p class="text-2xl font-bold text-secondary-600 group-hover:text-secondary-700 transition">
                {{ todayTotals.protein || 0 }}
                <span class="text-sm font-normal text-gray-400">/ {{ dailyGoalProtein || 150 }} g</span>
              </p>
            </div>
            <div class="w-12 h-12 bg-secondary-100 rounded-full flex items-center justify-center group-hover:bg-secondary-200 transition">
              <span class="text-2xl">🥩</span>
            </div>
          </div>
          <div class="mt-2">
            <div class="flex justify-between text-xs text-gray-500 mb-1">
              <span>Progreso</span>
              <span>{{ getProteinPercentage() }}%</span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div class="bg-secondary-500 rounded-full h-2 transition-all duration-700 ease-out" 
                   [style.width.%]="getProteinPercentage()"></div>
            </div>
          </div>
        </div>
        
        <div class="card p-4 hover:scale-105 transition-all duration-300 cursor-pointer group" (click)="showDetail('water')">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500 text-sm">Agua</p>
              <p class="text-2xl font-bold text-blue-600 group-hover:text-blue-700 transition">
                {{ todayTotals.water || 0 }}
                <span class="text-sm font-normal text-gray-400">/ {{ waterGoal || 2.5 }} L</span>
              </p>
            </div>
            <div class="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center group-hover:bg-blue-200 transition">
              <span class="text-2xl">💧</span>
            </div>
          </div>
          <div class="mt-2">
            <div class="flex justify-between text-xs text-gray-500 mb-1">
              <span>Progreso</span>
              <span>{{ getWaterPercentage() }}%</span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div class="bg-blue-500 rounded-full h-2 transition-all duration-700 ease-out" 
                   [style.width.%]="getWaterPercentage()"></div>
            </div>
          </div>
        </div>
        
        <div class="card p-4 hover:scale-105 transition-all duration-300 cursor-pointer group" (click)="showDetail('steps')">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500 text-sm">Pasos</p>
              <p class="text-2xl font-bold text-green-600 group-hover:text-green-700 transition">
                {{ todaySteps || 0 }}
                <span class="text-sm font-normal text-gray-400">/ {{ stepGoal || 8000 }}</span>
              </p>
            </div>
            <div class="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center group-hover:bg-green-200 transition">
              <span class="text-2xl">👟</span>
            </div>
          </div>
          <div class="mt-2">
            <div class="flex justify-between text-xs text-gray-500 mb-1">
              <span>Progreso</span>
              <span>{{ getStepPercentage() }}%</span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div class="bg-green-500 rounded-full h-2 transition-all duration-700 ease-out" 
                   [style.width.%]="getStepPercentage()"></div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Charts Row - con tamaño controlado -->
<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
  <div class="card p-4">
  <div class="flex justify-between items-center mb-4">
    <h3 class="font-semibold text-gray-800">📊 Evolución de Peso</h3>
    <div class="flex gap-2">
      <button (click)="changeWeightPeriod('week')" 
              class="text-xs px-3 py-1 rounded-full transition-all duration-200"
              [class.bg-primary-500]="weightPeriod === 'week'"
              [class.text-white]="weightPeriod === 'week'"
              [class.bg-gray-100]="weightPeriod !== 'week'"
              [class.text-gray-700]="weightPeriod !== 'week'"
              [class.hover:bg-gray-200]="weightPeriod !== 'week'">
        Semana
      </button>
      <button (click)="changeWeightPeriod('month')" 
              class="text-xs px-3 py-1 rounded-full transition-all duration-200"
              [class.bg-primary-500]="weightPeriod === 'month'"
              [class.text-white]="weightPeriod === 'month'"
              [class.bg-gray-100]="weightPeriod !== 'month'"
              [class.text-gray-700]="weightPeriod !== 'month'"
              [class.hover:bg-gray-200]="weightPeriod !== 'month'">
        Mes
      </button>
      <button (click)="changeWeightPeriod('year')" 
              class="text-xs px-3 py-1 rounded-full transition-all duration-200"
              [class.bg-primary-500]="weightPeriod === 'year'"
              [class.text-white]="weightPeriod === 'year'"
              [class.bg-gray-100]="weightPeriod !== 'year'"
              [class.text-gray-700]="weightPeriod !== 'year'"
              [class.hover:bg-gray-200]="weightPeriod !== 'year'">
        Año
      </button>
    </div>
  </div>
  <div style="height: 250px;">
    <canvas #weightChart style="max-height: 220px; width: 100%;"></canvas>
  </div>
</div>
  
  <div class="card p-4">
    <h3 class="font-semibold text-gray-800 text-sm mb-3">🥗 Distribución de Macronutrientes</h3>
    <div style="height: 250px; display: flex; justify-content: center;">
      <canvas #macroChart style="max-height: 180px; max-width: 180px;"></canvas>
    </div>
    <div class="mt-2 grid grid-cols-3 gap-1 text-center text-xs">
      <div class="p-1 rounded-lg bg-orange-50">
        <span class="inline-block w-2 h-2 rounded-full bg-orange-500 mr-1"></span>
        <span>Prot: {{ macroPercentages.protein || 30 }}%</span>
      </div>
      <div class="p-1 rounded-lg bg-yellow-50">
        <span class="inline-block w-2 h-2 rounded-full bg-yellow-500 mr-1"></span>
        <span>Carb: {{ macroPercentages.carbs || 40 }}%</span>
      </div>
      <div class="p-1 rounded-lg bg-green-50">
        <span class="inline-block w-2 h-2 rounded-full bg-green-500 mr-1"></span>
        <span>Gras: {{ macroPercentages.fats || 30 }}%</span>
      </div>
    </div>
  </div>
</div>
      
      <!-- Progreso Semanal - Versión con *ngIf -->
      <div class="card p-4">
        <h3 class="font-semibold text-gray-800 mb-4">📈 Progreso Semanal</h3>
        
        <!-- Mostrar datos -->
        <div class="space-y-3" *ngIf="weeklyProgress && weeklyProgress.length > 0">
          <div *ngFor="let day of weeklyProgress; let i = index" class="flex items-center gap-3">
            <span class="w-12 text-sm font-medium">{{ day.day }}</span>
            <div class="flex-1">
              <div class="flex justify-between text-xs text-gray-500 mb-1">
                <span>{{ day.calories }} kcal</span>
                <span>{{ day.compliance }}%</span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                <div class="bg-primary-500 rounded-full h-2" [style.width.%]="day.compliance"></div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Mensaje de carga -->
        <div *ngIf="!weeklyProgress || weeklyProgress.length === 0" class="text-center py-4 text-gray-400">
          Cargando datos...
        </div>
      </div>
      
      <!-- Recent Meals -->
      <div class="card p-4">
        <div class="flex justify-between items-center mb-4">
          <h3 class="font-semibold text-gray-800">🍽️ Comidas Recientes</h3>
          <a routerLink="/patient/tracking" class="text-primary-600 text-sm hover:underline">Ver todas →</a>
        </div>
        <div class="space-y-3">
          <div *ngFor="let meal of recentMeals" class="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition cursor-pointer" (click)="viewMealDetail(meal)">
            <div class="flex items-center space-x-3">
              <span class="text-2xl">{{ getMealIcon(meal.type) }}</span>
              <div>
                <p class="font-medium">{{ getMealName(meal.type) }}</p>
                <p class="text-xs text-gray-500">{{ (meal.items && meal.items.length) || 0 }} alimentos</p>
              </div>
            </div>
            <div class="text-right">
              <p class="font-semibold text-primary-600">{{ meal.totalCalories || 0 }} kcal</p>
              <p class="text-xs text-gray-500">{{ getFirstMealTime(meal.items) }}</p>
            </div>
          </div>
          <div *ngIf="recentMeals.length === 0" class="text-center py-8 text-gray-400">
            <p>No hay comidas registradas hoy</p>
            <a routerLink="/patient/tracking" class="inline-block mt-2 text-primary-600">Registrar comida →</a>
          </div>
        </div>
      </div>
      
      <!-- Tip del Día -->
      <div class="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-100">
        <div class="flex items-start space-x-3">
          <span class="text-2xl">💡</span>
          <div>
            <h4 class="font-semibold text-blue-800">Tip del día</h4>
            <p class="text-sm text-blue-700">{{ dailyTip }}</p>
          </div>
        </div>
      </div>
      
      <!-- Quick Actions -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <button (click)="quickAddWater()" class="flex flex-col items-center p-4 bg-blue-50 rounded-xl hover:bg-blue-100 transition-all duration-300 hover:scale-105 group">
          <span class="text-3xl mb-2 group-hover:animate-bounce">💧</span>
          <span class="text-sm font-medium text-blue-700">+250ml Agua</span>
        </button>
        <button (click)="quickLogWeight()" class="flex flex-col items-center p-4 bg-purple-50 rounded-xl hover:bg-purple-100 transition-all duration-300 hover:scale-105 group">
          <span class="text-3xl mb-2 group-hover:animate-pulse">⚖️</span>
          <span class="text-sm font-medium text-purple-700">Registrar Peso</span>
        </button>
        <button routerLink="/patient/goals" class="flex flex-col items-center p-4 bg-green-50 rounded-xl hover:bg-green-100 transition-all duration-300 hover:scale-105 group">
          <span class="text-3xl mb-2 group-hover:animate-pulse">🎯</span>
          <span class="text-sm font-medium text-green-700">Ver Metas</span>
        </button>
        <button routerLink="/patient/prescription" class="flex flex-col items-center p-4 bg-orange-50 rounded-xl hover:bg-orange-100 transition-all duration-300 hover:scale-105 group">
          <span class="text-3xl mb-2 group-hover:animate-pulse">📋</span>
          <span class="text-sm font-medium text-orange-700">Plan Nutricional</span>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .animation-delay-100 { animation-delay: 100ms; }
    .animation-delay-200 { animation-delay: 200ms; }
    .animation-delay-300 { animation-delay: 300ms; }
    
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }
    
    .animate-fade-in {
      animation: fadeIn 0.5s ease-out;
    }
    
    @keyframes slideUp {
      from { opacity: 0; transform: translateY(30px); }
      to { opacity: 1; transform: translateY(0); }
    }
    
    .animate-slide-up {
      animation: slideUp 0.4s ease-out;
    }
    
    @keyframes bounce {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-5px); }
    }
    
    .animate-bounce {
      animation: bounce 0.5s ease-in-out;
    }
  `]
})
export class PatientDashboardComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('weightChart') weightChartCanvas!: ElementRef;
  @ViewChild('macroChart') macroChartCanvas!: ElementRef;
  
  private apiService = inject(ApiService);
  private authService = inject(AuthService);
  private geolocationService = inject(GeolocationService);
  private notificationService = inject(NotificationService);
  
  user: any = null;
  location: any = null;
  today = new Date();
  streakDays = 0;
  weightPeriod: 'week' | 'month' | 'year' = 'month';
  // Agrega estas variables en la clase
  // weightHistoryData: any[] = []; // Almacena todos los datos de peso
  dailyTip = '';
  
  // Datos del día
  todayData: DailyData = {};
  todayTotals: Totals = { calories: 0, protein: 0, carbs: 0, fats: 0, water: 0 };
  todayCompliance = 0;
  todaySteps = 0;
  
  // Metas
  dailyGoalCalories = 2000;
  dailyGoalProtein = 150;
  waterGoal = 2.5;
  stepGoal = 8000;
  
  // Datos para gráficos
  recentMeals: { type: string; items: MealItem[]; totalCalories: number }[] = [];
  weeklyProgress: { day: string; calories: number; compliance: number }[] = [];
  // weeklyWeight: any[] = [];
  achievements: { title: string; date: string; icon: string }[] = [];
  
  // Porcentajes de macros
  macroPercentages = { protein: 30, carbs: 40, fats: 30 };
  
  // Gráficos
  private weightChart: Chart | null = null;
  private macroChart: Chart | null = null;
  private weightData: any[] = [];
weightHistoryData: { date: Date; weight: number }[] = [];
weeklyWeight: { day: string; weight: number; compliance: number }[] = [];

  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();
    this.loadLocation();
    this.loadDashboardData();
    this.loadWeeklyProgress();
    this.loadAchievements();
    this.loadDailyTip();
    this.loadStreak();
  }
  
  ngAfterViewInit(): void {
    setTimeout(() => {
      this.initCharts();
    }, 500);
  }
  
  ngOnDestroy(): void {
    if (this.weightChart) this.weightChart.destroy();
    if (this.macroChart) this.macroChart.destroy();
  }
  
initializeWeightData(): void {
  // Datos de ejemplo para mostrar en el gráfico
  this.weightHistoryData = [
    { date: new Date(2026, 0, 1), weight: 85 },
    { date: new Date(2026, 0, 8), weight: 84.2 },
    { date: new Date(2026, 0, 15), weight: 83.5 },
    { date: new Date(2026, 0, 22), weight: 82.8 },
    { date: new Date(2026, 0, 29), weight: 82.1 },
    { date: new Date(2026, 1, 5), weight: 81.5 },
    { date: new Date(2026, 1, 12), weight: 80.9 }
  ];
  
  this.weeklyWeight = [
    { day: 'Lun', weight: 82.5, compliance: 78 },
    { day: 'Mar', weight: 82.3, compliance: 85 },
    { day: 'Mié', weight: 82.0, compliance: 72 },
    { day: 'Jue', weight: 81.8, compliance: 92 },
    { day: 'Vie', weight: 81.5, compliance: 65 },
    { day: 'Sáb', weight: 81.3, compliance: 88 },
    { day: 'Dom', weight: 81.0, compliance: 82 }
  ];
}

  getFirstMealTime(items: MealItem[] | undefined): string {
    if (items && items.length > 0 && items[0].time) {
      return new Date(items[0].time).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    }
    return '--:--';
  }
  
  async loadLocation(): Promise<void> {
    try {
      this.location = await this.geolocationService.getUserLocation().toPromise();
    } catch (error) {
      console.error('Error loading location:', error);
    }
  }
  
changeWeightPeriod(period: 'week' | 'month' | 'year'): void {
  this.weightPeriod = period;
  this.updateWeightChart();
  
  let periodText = '';
  switch(period) {
    case 'week': 
      periodText = 'esta semana'; 
      break;
    case 'month': 
      periodText = 'este mes'; 
      break;
    case 'year': 
      periodText = 'este año'; 
      break;
  }
  this.notificationService.showInfo(`Mostrando evolución de peso de ${periodText}`);
}

 // Modifica el método loadDashboardData
loadDashboardData(): void {
  const patientId = this.authService.getUserId();
  if (!patientId) return;
  
  // Cargar tracking de hoy
  this.apiService.getTodayTracking(patientId).subscribe({
    next: (res) => {
      if (res.success && res.data) {
        this.todayData = res.data;
        this.todayTotals = res.data.totals || { calories: 0, protein: 0, carbs: 0, fats: 0, water: 0 };
        this.todayCompliance = res.data.comparison?.compliancePercentage || 0;
        this.recentMeals = this.getRecentMeals(res.data.meals);
      }
    },
    error: (err) => console.error('Error loading tracking:', err)
  });
  
  // Cargar expedientes para evolución de peso
  this.apiService.getPatientRecords(patientId).subscribe({
    next: (res) => {
      if (res.success && res.data && res.data.length > 0) {
        // Transformar los datos para el gráfico
        this.weightHistoryData = res.data.map((record: any) => ({
          date: new Date(record.recordDate),
          weight: record.anthropometry?.weight || 0
        })).filter(w => w.weight > 0);
        
        this.initWeightChart();
      } else {
        // Si no hay datos reales, usar datos de ejemplo
        this.initializeWeightData();
        this.initWeightChart();
      }
    },
    error: (err) => {
      console.error('Error loading records:', err);
      // Usar datos de ejemplo si hay error
      this.initializeWeightData();
      this.initWeightChart();
    }
  });
}

  loadWeeklyProgress(): void {
    this.weeklyProgress = [
      { day: 'Lun', calories: 1850, compliance: 78 },
      { day: 'Mar', calories: 1920, compliance: 85 },
      { day: 'Mié', calories: 1780, compliance: 72 },
      { day: 'Jue', calories: 2010, compliance: 92 },
      { day: 'Vie', calories: 1650, compliance: 65 },
      { day: 'Sáb', calories: 2100, compliance: 88 },
      { day: 'Dom', calories: 1950, compliance: 82 }
    ];

//     // Para ver si la variable tiene datos
// console.log(this.weeklyProgress);
  }
  
  loadAchievements(): void {
    this.achievements = [
      { title: 'Primera semana completa', date: new Date().toISOString(), icon: '🏆' },
      { title: '10 días de seguimiento', date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), icon: '⭐' },
      { title: 'Meta de agua alcanzada', date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), icon: '💧' }
    ];
  }
  
  loadDailyTip(): void {
    const tips = [
      'Beber agua antes de las comidas ayuda a controlar el apetito',
      'Incluir proteína en cada comida ayuda a mantener la saciedad',
      'Las frutas enteras son mejores que los jugos, conservan la fibra',
      'Caminar 10 minutos después de cada comida mejora la digestión',
      'Dormir 7-8 horas ayuda a regular las hormonas del hambre'
    ];
    this.dailyTip = tips[Math.floor(Math.random() * tips.length)];
  }
  
  loadStreak(): void {
    this.streakDays = Math.floor(Math.random() * 30) + 1;
  }
  
  getCaloriePercentage(): number {
    const current = this.todayTotals?.calories || 0;
    const target = this.dailyGoalCalories || 2000;
    return Math.min(100, Math.round((current / target) * 100));
  }
  
  getProteinPercentage(): number {
    const current = this.todayTotals?.protein || 0;
    const target = this.dailyGoalProtein || 150;
    return Math.min(100, Math.round((current / target) * 100));
  }
  
  getWaterPercentage(): number {
    const current = this.todayTotals?.water || 0;
    return Math.min(100, Math.round((current / this.waterGoal) * 100));
  }
  
  getStepPercentage(): number {
    return Math.min(100, Math.round((this.todaySteps / this.stepGoal) * 100));
  }
  
  getLocalTime(): string {
    return new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  }
  
  getMealIcon(mealType: string): string {
    const icons: Record<string, string> = {
      breakfast: '🌅',
      morningSnack: '🍎',
      lunch: '🥗',
      afternoonSnack: '🍌',
      dinner: '🍽️'
    };
    return icons[mealType] || '🍽️';
  }
  
  getMealName(mealType: string): string {
    const names: Record<string, string> = {
      breakfast: 'Desayuno',
      morningSnack: 'Media Mañana',
      lunch: 'Almuerzo',
      afternoonSnack: 'Merienda',
      dinner: 'Cena'
    };
    return names[mealType] || 'Comida';
  }
  
  getRecentMeals(meals: any): { type: string; items: MealItem[]; totalCalories: number }[] {
    const recent = [];
    const mealTypes = ['breakfast', 'morningSnack', 'lunch', 'afternoonSnack', 'dinner'];
    
    for (const type of mealTypes) {
      if (meals?.[type]?.length) {
        const items = meals[type] as MealItem[];
        const totalCalories = items.reduce((sum, item) => sum + (item.calories || 0), 0);
        recent.push({ type, items, totalCalories });
      }
    }
    return recent.slice(0, 5);
  }
  
  initCharts(): void {
    this.initWeightChart();
    this.initMacroChart();
  }
  

initWeightChart(): void {
  if (!this.weightChartCanvas) return;
  
  // Si no hay datos, usar datos de ejemplo
  if (!this.weightHistoryData || this.weightHistoryData.length === 0) {
    this.initializeWeightData();
  }
  
  let filteredData = [...this.weightHistoryData];
  const now = new Date();
  
  // Filtrar según el período seleccionado
  if (this.weightPeriod === 'week') {
    const weekAgo = new Date(now);
    weekAgo.setDate(now.getDate() - 7);
    // w.date ya es un Date, no usar new Date() nuevamente
    filteredData = this.weightHistoryData.filter(w => w.date >= weekAgo);
  } else if (this.weightPeriod === 'month') {
    const monthAgo = new Date(now);
    monthAgo.setMonth(now.getMonth() - 1);
    filteredData = this.weightHistoryData.filter(w => w.date >= monthAgo);
  }
  // 'year' muestra todos los datos (sin filtro adicional)
  
  // Si después del filtro no hay datos, mostrar todos
  if (filteredData.length === 0) {
    filteredData = this.weightHistoryData;
  }
  
  const dates = filteredData.map(w => {
    if (w.date instanceof Date && !isNaN(w.date.getTime())) {
      return w.date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });
    }
    return 'Fecha';
  });
  
  const weights = filteredData.map(w => w.weight);
  
  // Destruir gráfico anterior si existe
  if (this.weightChart) {
    this.weightChart.destroy();
  }
  
  this.weightChart = new Chart(this.weightChartCanvas.nativeElement, {
    type: 'line',
    data: {
      labels: dates,
      datasets: [{
        label: 'Peso (kg)',
        data: weights,
        borderColor: '#4caf50',
        backgroundColor: 'rgba(76, 175, 80, 0.1)',
        tension: 0.3,
        fill: true,
        pointBackgroundColor: '#4caf50',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { position: 'top' },
        tooltip: { 
          callbacks: { 
            label: (ctx) => `${ctx.raw} kg` 
          }
        }
      },
      scales: {
        y: {
          title: { display: true, text: 'Peso (kg)' },
          min: weights.length > 0 ? Math.min(...weights) - 1 : 50,
          max: weights.length > 0 ? Math.max(...weights) + 1 : 100
        }
      }
    }
  });
}

// Si quieres usar los datos semanales para otro gráfico
initWeeklyWeightChart(): void {
  if (!this.weightChartCanvas) return;
  
  if (this.weeklyWeight.length === 0) {
    this.initializeWeightData();
  }
  
  const days = this.weeklyWeight.map(w => w.day);
  const weights = this.weeklyWeight.map(w => w.weight);
  
  if (this.weightChart) this.weightChart.destroy();
  
  this.weightChart = new Chart(this.weightChartCanvas.nativeElement, {
    type: 'bar',
    data: {
      labels: days,
      datasets: [{
        label: 'Peso (kg)',
        data: weights,
        backgroundColor: '#4caf50',
        borderRadius: 8,
        barPercentage: 0.6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { position: 'top' },
        tooltip: { 
          callbacks: { 
            label: (ctx) => `${ctx.raw} kg` 
          }
        }
      },
      scales: {
        y: {
          title: { display: true, text: 'Peso (kg)' },
          min: Math.min(...weights) - 1,
          max: Math.max(...weights) + 1
        }
      }
    }
  });
}

initMacroChart(): void {
  if (!this.macroChartCanvas) return;
  
  if (this.macroChart) this.macroChart.destroy();
  
  this.macroChart = new Chart(this.macroChartCanvas.nativeElement, {
    type: 'doughnut',
    data: {
      labels: ['Proteínas', 'Carbohidratos', 'Grasas'],
      datasets: [{
        data: [this.macroPercentages.protein, this.macroPercentages.carbs, this.macroPercentages.fats],
        backgroundColor: ['#ff9800', '#ffc107', '#4caf50'],
        borderWidth: 0,
        hoverOffset: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      cutout: '60%',
      plugins: {
        legend: { 
          position: 'bottom', 
          labels: { font: { size: 10 }, boxWidth: 8 }
        },
        tooltip: { 
          callbacks: { 
            label: (ctx) => `${ctx.label}: ${ctx.raw}%` 
          },
          bodyFont: { size: 11 }
        }
      }
    }
  });
}

updateWeightChart(): void {
  if (!this.weightChartCanvas) return;
  
  let labels: string[] = [];
  let data: number[] = [];
  
  if (this.weightPeriod === 'week') {
    // Usar weeklyWeight (no weeklyWeightData)
    if (this.weeklyWeight && this.weeklyWeight.length > 0) {
      labels = this.weeklyWeight.map((w: { day: string; weight: number }) => w.day);
      data = this.weeklyWeight.map((w: { day: string; weight: number }) => w.weight);
    } else {
      // Datos de ejemplo si no hay datos semanales
      this.weeklyWeight = [
        { day: 'Lun', weight: 82.5, compliance: 78 },
        { day: 'Mar', weight: 82.3, compliance: 85 },
        { day: 'Mié', weight: 82.0, compliance: 72 },
        { day: 'Jue', weight: 81.8, compliance: 92 },
        { day: 'Vie', weight: 81.5, compliance: 65 },
        { day: 'Sáb', weight: 81.3, compliance: 88 },
        { day: 'Dom', weight: 81.0, compliance: 82 }
      ];
      labels = this.weeklyWeight.map(w => w.day);
      data = this.weeklyWeight.map(w => w.weight);
    }
  } else if (this.weightPeriod === 'month') {
    // Usar datos de los últimos 30 días
    const today = new Date();
    const monthAgo = new Date(today);
    monthAgo.setMonth(today.getMonth() - 1);
    
    const filteredData = this.weightHistoryData.filter((w: { date: Date; weight: number }) => w.date >= monthAgo);
    labels = filteredData.map((w: { date: Date; weight: number }) => w.date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }));
    data = filteredData.map((w: { date: Date; weight: number }) => w.weight);
  } else {
    // Usar todos los datos (vista año)
    labels = this.weightHistoryData.map((w: { date: Date; weight: number }) => w.date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }));
    data = this.weightHistoryData.map((w: { date: Date; weight: number }) => w.weight);
  }
  
  // Si no hay datos después del filtro, mostrar mensaje
  if (data.length === 0) {
    this.showNoDataMessage();
    return;
  }
  
  // Destruir gráfico anterior si existe
  if (this.weightChart) {
    this.weightChart.destroy();
  }
  
  // Tipo de gráfico según período
  const chartType = this.weightPeriod === 'week' ? 'bar' : 'line';
  
  this.weightChart = new Chart(this.weightChartCanvas.nativeElement, {
    type: chartType as any,
    data: {
      labels: labels,
      datasets: [{
        label: 'Peso (kg)',
        data: data,
        borderColor: '#4caf50',
        backgroundColor: this.weightPeriod === 'week' ? '#4caf50' : 'rgba(76, 175, 80, 0.1)',
        borderWidth: 2,
        tension: 0.3,
        fill: this.weightPeriod !== 'week',
        pointBackgroundColor: '#4caf50',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: this.weightPeriod === 'week' ? 0 : 4,
        pointHoverRadius: 6,
        barPercentage: 0.6,
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { position: 'top' },
        tooltip: { 
          callbacks: { 
            label: (ctx: any) => `${ctx.raw} kg` 
          }
        }
      },
      scales: {
        y: {
          title: { display: true, text: 'Peso (kg)' },
          min: Math.min(...data) - 1,
          max: Math.max(...data) + 1
        },
        x: {
          title: { display: true, text: this.weightPeriod === 'week' ? 'Día' : 'Fecha' }
        }
      }
    }
  });
}

// 3. Corrige el método showNoDataMessage
showNoDataMessage(): void {
  if (this.weightChart) {
    this.weightChart.destroy();
  }
  

  
  const canvas = this.weightChartCanvas?.nativeElement;
  if (canvas) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.font = '14px Arial';
      ctx.fillStyle = '#999';
      ctx.textAlign = 'center';
      ctx.fillText('No hay datos de peso disponibles', canvas.width / 2, canvas.height / 2);
    }
  }
}


  
  showDetail(type: string): void {
    this.notificationService.showInfo(`Ver detalles de ${type}`);
  }
  
  viewMealDetail(meal: any): void {
    this.notificationService.showInfo(`Ver detalles de ${meal.type}`);
  }
  
  quickAddWater(): void {
    const patientId = this.authService.getUserId();
    if (!patientId) return;
    
    this.apiService.logWater(patientId, 0.25).subscribe({
      next: () => {
        this.todayTotals.water += 0.25;
        this.notificationService.showSuccess('+250ml de agua registrados');
      },
      error: () => this.notificationService.showError('Error al registrar agua')
    });
  }
  
  quickLogWeight(): void {
    const weight = prompt('Ingresa tu peso actual (kg):');
    if (weight && !isNaN(parseFloat(weight))) {
      const patientId = this.authService.getUserId();
      if (patientId) {
        this.apiService.logWeight(patientId, parseFloat(weight)).subscribe({
          next: () => {
            this.notificationService.showSuccess(`Peso registrado: ${weight} kg`);
            this.loadDashboardData();
          },
          error: () => this.notificationService.showError('Error al registrar peso')
        });
      }
    }
  }
}





// // src/app/features/patient/patient-dashboard.component.ts
// import { Component, OnInit, OnDestroy, inject, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { RouterLink } from '@angular/router';
// import { Chart, registerables } from 'chart.js';
// import { ApiService } from '../../core/services/api.service';
// import { AuthService } from '../../core/services/auth.service';
// import { GeolocationService } from '../../core/services/geolocation.service';
// import { NotificationService } from '../../core/services/notification.service';

// Chart.register(...registerables);

// // Definir interfaces para los tipos de datos
// interface Totals {
//   calories: number;
//   protein: number;
//   carbs: number;
//   fats: number;
//   water: number;
// }

// interface Comparison {
//   compliancePercentage: number;
// }

// interface MealItem {
//   foodName: string;
//   portion: string;
//   grams: number;
//   calories: number;
//   protein: number;
//   carbs: number;
//   fats: number;
// }

// interface DailyData {
//   totals?: Totals;
//   comparison?: Comparison;
//   meals?: {
//     breakfast?: MealItem[];
//     morningSnack?: MealItem[];
//     lunch?: MealItem[];
//     afternoonSnack?: MealItem[];
//     dinner?: MealItem[];
//   };
// }

// interface MacroGoal {
//   target: number;
//   percentage?: number;
// }

// interface MacroGoals {
//   calories: MacroGoal;
//   protein: MacroGoal;
//   carbs: MacroGoal;
//   fats: MacroGoal;
// }

// interface ActivityGoals {
//   steps: number;
//   activeMinutes: number;
// }

// interface GoalsData {
//   macroGoals?: MacroGoals;
//   waterGoal?: number;
//   activityGoals?: ActivityGoals;
// }

// interface ClinicalRecord {
//   recordDate: string;
//   anthropometry: {
//     weight: number;
//     height: number;
//   };
// }

// @Component({
//   selector: 'app-patient-dashboard',
//   standalone: true,
//   imports: [CommonModule, RouterLink],
//   template: `
//     <div class="space-y-6 animate-fade-in">
//       <!-- Welcome Section -->
//       <div class="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-6 text-white">
//         <div class="flex justify-between items-start">
//           <div>
//             <h1 class="text-2xl font-bold mb-2">¡Bienvenido, {{ user?.fullName?.split(' ')[0] }}! 👋</h1>
//             <p class="text-primary-100">Hoy es {{ today | date:'EEEE, d MMMM' }}</p>
//             <div class="mt-4 flex items-center space-x-2 text-sm">
//               <span class="bg-white/20 px-3 py-1 rounded-full">📍 {{ location?.country || 'España' }}</span>
//               <span class="bg-white/20 px-3 py-1 rounded-full">🕐 {{ getLocalTime() }}</span>
//             </div>
//           </div>
//           <div class="text-right">
//             <div class="bg-white/20 rounded-xl p-3 text-center">
//               <p class="text-2xl font-bold">{{ todayCompliance || 0 }}%</p>
//               <p class="text-xs text-primary-100">Cumplimiento hoy</p>
//             </div>
//           </div>
//         </div>
//       </div>
      
//       <!-- Stats Grid -->
//       <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//         <div class="card p-4 hover:scale-105 transition-transform">
//           <div class="flex items-center justify-between">
//             <div>
//               <p class="text-gray-500 text-sm">Calorías Hoy</p>
//               <p class="text-2xl font-bold text-primary-600">{{ todayTotals!.calories || 0 }} <span class="text-sm font-normal text-gray-400">/ {{ dailyGoalCalories || 2000 }} kcal</span></p>
//             </div>
//             <div class="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
//               <span class="text-2xl">🔥</span>
//             </div>
//           </div>
//           <div class="mt-2 w-full bg-gray-200 rounded-full h-2">
//             <div class="bg-primary-500 rounded-full h-2 transition-all" [style.width.%]="getCaloriePercentage()"></div>
//           </div>
//         </div>
        
//         <div class="card p-4 hover:scale-105 transition-transform">
//           <div class="flex items-center justify-between">
//             <div>
//               <p class="text-gray-500 text-sm">Proteínas</p>
//               <p class="text-2xl font-bold text-secondary-600">{{ todayTotals!.protein || 0 }} <span class="text-sm font-normal text-gray-400">/ {{ dailyGoalProtein || 150 }} g</span></p>
//             </div>
//             <div class="w-12 h-12 bg-secondary-100 rounded-full flex items-center justify-center">
//               <span class="text-2xl">🥩</span>
//             </div>
//           </div>
//           <div class="mt-2 w-full bg-gray-200 rounded-full h-2">
//             <div class="bg-secondary-500 rounded-full h-2 transition-all" [style.width.%]="getProteinPercentage()"></div>
//           </div>
//         </div>
        
//         <div class="card p-4 hover:scale-105 transition-transform">
//           <div class="flex items-center justify-between">
//             <div>
//               <p class="text-gray-500 text-sm">Agua</p>
//               <p class="text-2xl font-bold text-blue-600">{{ todayTotals!.water || 0 }} <span class="text-sm font-normal text-gray-400">/ {{ waterGoal || 2.5 }} L</span></p>
//             </div>
//             <div class="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
//               <span class="text-2xl">💧</span>
//             </div>
//           </div>
//           <div class="mt-2 w-full bg-gray-200 rounded-full h-2">
//             <div class="bg-blue-500 rounded-full h-2 transition-all" [style.width.%]="getWaterPercentage()"></div>
//           </div>
//         </div>
        
//         <div class="card p-4 hover:scale-105 transition-transform">
//           <div class="flex items-center justify-between">
//             <div>
//               <p class="text-gray-500 text-sm">Pasos</p>
//               <p class="text-2xl font-bold text-green-600">{{ todaySteps || 0 }} <span class="text-sm font-normal text-gray-400">/ {{ stepGoal || 8000 }}</span></p>
//             </div>
//             <div class="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
//               <span class="text-2xl">👟</span>
//             </div>
//           </div>
//           <div class="mt-2 w-full bg-gray-200 rounded-full h-2">
//             <div class="bg-green-500 rounded-full h-2 transition-all" [style.width.%]="getStepPercentage()"></div>
//           </div>
//         </div>
//       </div>
      
//       <!-- Charts Row -->
//       <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
//         <div class="card p-4">
//           <h3 class="font-semibold text-gray-800 mb-4">📊 Evolución de Peso</h3>
//           <canvas #weightChart></canvas>
//         </div>
//         <div class="card p-4">
//           <h3 class="font-semibold text-gray-800 mb-4">🥗 Distribución de Macronutrientes</h3>
//           <canvas #macroChart></canvas>
//           <div class="mt-4 grid grid-cols-3 gap-2 text-center text-sm">
//             <div><span class="inline-block w-3 h-3 rounded-full bg-orange-500 mr-1"></span>Proteínas: {{ macroPercentages!.protein || 30 }}%</div>
//             <div><span class="inline-block w-3 h-3 rounded-full bg-yellow-500 mr-1"></span>Carbos: {{ macroPercentages!.carbs || 40 }}%</div>
//             <div><span class="inline-block w-3 h-3 rounded-full bg-green-500 mr-1"></span>Grasas: {{ macroPercentages!.fats || 30 }}%</div>
//           </div>
//         </div>
//       </div>
      
//       <!-- Recent Meals -->
//       <div class="card p-4">
//         <div class="flex justify-between items-center mb-4">
//           <h3 class="font-semibold text-gray-800">🍽️ Comidas Recientes</h3>
//           <a routerLink="/patient/tracking" class="text-primary-600 text-sm hover:underline">Ver todas →</a>
//         </div>
//         <div class="space-y-3">
//           <div *ngFor="let meal of recentMeals" class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
//             <div class="flex items-center space-x-3">
//               <span class="text-2xl">{{ getMealIcon(meal.type) }}</span>
//               <div>
//                 <p class="font-medium">{{ getMealName(meal.type) }}</p>
//                 <p class="text-xs text-gray-500">{{ meal.items!.length || 0 }} alimentos</p>
//               </div>
//             </div>
//             <div class="text-right">
//               <p class="font-semibold">{{ meal.totalCalories || 0 }} kcal</p>
//             </div>
//           </div>
//           <div *ngIf="recentMeals.length === 0" class="text-center py-8 text-gray-400">
//             <p>No hay comidas registradas hoy</p>
//             <a routerLink="/patient/tracking" class="inline-block mt-2 text-primary-600">Registrar comida →</a>
//           </div>
//         </div>
//       </div>
      
//       <!-- Quick Actions -->
//       <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
//         <button (click)="quickAddWater()" class="flex flex-col items-center p-4 bg-blue-50 rounded-xl hover:bg-blue-100 transition-colors">
//           <span class="text-3xl mb-2">💧</span>
//           <span class="text-sm font-medium text-blue-700">+250ml Agua</span>
//         </button>
//         <button (click)="quickLogWeight()" class="flex flex-col items-center p-4 bg-purple-50 rounded-xl hover:bg-purple-100 transition-colors">
//           <span class="text-3xl mb-2">⚖️</span>
//           <span class="text-sm font-medium text-purple-700">Registrar Peso</span>
//         </button>
//         <button routerLink="/patient/goals" class="flex flex-col items-center p-4 bg-green-50 rounded-xl hover:bg-green-100 transition-colors">
//           <span class="text-3xl mb-2">🎯</span>
//           <span class="text-sm font-medium text-green-700">Ver Metas</span>
//         </button>
//         <button routerLink="/patient/prescription" class="flex flex-col items-center p-4 bg-orange-50 rounded-xl hover:bg-orange-100 transition-colors">
//           <span class="text-3xl mb-2">📋</span>
//           <span class="text-sm font-medium text-orange-700">Plan Nutricional</span>
//         </button>
//       </div>
//     </div>
//   `
// })
// export class PatientDashboardComponent implements OnInit, OnDestroy, AfterViewInit {
//   @ViewChild('weightChart') weightChartCanvas!: ElementRef;
//   @ViewChild('macroChart') macroChartCanvas!: ElementRef;
  
//   private apiService = inject(ApiService);
//   private authService = inject(AuthService);
//   private geolocationService = inject(GeolocationService);
//   private notificationService = inject(NotificationService);
  
//   user: any = null;
//   location: any = null;
//   today = new Date();
  
//   // Datos del día
//   todayData: DailyData = {};
//   todayTotals: Totals = { calories: 400, protein: 50, carbs: 10, fats: 10, water: 20 };
//   todayCompliance = 0;
//   todaySteps = 0;
  
//   // Metas
//   dailyGoalCalories = 2000;
//   dailyGoalProtein = 150;
//   waterGoal = 2.5;
//   stepGoal = 8000;
  
//   // // Comidas recientes
//   // recentMeals: { type: string; items: MealItem[{'foodName': 'Frijoles fritos', quantity: 100, calories: 50, protein: 100, carbs: 0, fats: 10}]; totalCalories: number }[] = [];
  
// // interface MealItem {
// //     foodName: string;
// //     portion: string;
// //     grams: number;
// //     calories: number;
// //     protein: number;
// //     carbs: number;
// //     fats: number;
// // }

//   // Comidas recientes
//   recentMeals: { type: string; items: MealItem[]; totalCalories: number }[] = [];

//   // Porcentajes de macros
//   macroPercentages = { protein: 30, carbs: 40, fats: 30 };
  
//   // Gráficos
//   private weightChart: Chart | null = null;
//   private macroChart: Chart | null = null;
  
//   ngOnInit(): void {
//     this.user = this.authService.getCurrentUser();
//     this.loadLocation();
//     this.loadDashboardData();
//   }
  
//   ngAfterViewInit(): void {
//     // Los gráficos se inicializan después de tener datos
//   }
  
//   ngOnDestroy(): void {
//     if (this.weightChart) this.weightChart.destroy();
//     if (this.macroChart) this.macroChart.destroy();
//   }
  
//   async loadLocation(): Promise<void> {
//     try {
//       this.location = await this.geolocationService.getUserLocation().toPromise();
//     } catch (error) {
//       console.error('Error loading location:', error);
//     }
//   }
  
//   loadDashboardData(): void {
//     const patientId = this.authService.getUserId();
//     if (!patientId) return;
    
//     // Cargar tracking de hoy
//     this.apiService.getTodayTracking(patientId).subscribe({
//       next: (res) => {
//         if (res.success && res.data) {
//           this.todayData = res.data;
//           this.todayTotals = res.data.totals || { calories: 800, protein:300, carbs: 300, fats: 20, water: 3 };
//           this.todayCompliance = res.data.comparison?.compliancePercentage || 0;
//           this.recentMeals = this.getRecentMeals(res.data.meals);
//         }
//       },
//       error: (err) => console.error('Error loading tracking:', err)
//     });
    
//     // Cargar metas activas
//     this.apiService.getActiveGoals(patientId).subscribe({
//       next: (res) => {
//         if (res.success && res.data) {
//           const goals = res.data as GoalsData;
//           this.dailyGoalCalories = goals.macroGoals?.calories?.target || 2000;
//           this.dailyGoalProtein = goals.macroGoals?.protein?.target || 150;
//           this.waterGoal = goals.waterGoal || 2.5;
//           this.stepGoal = goals.activityGoals?.steps || 8000;
          
//           this.macroPercentages = {
//             protein: goals.macroGoals?.protein?.percentage || 30,
//             carbs: goals.macroGoals?.carbs?.percentage || 40,
//             fats: goals.macroGoals?.fats?.percentage || 30
//           };
          
//           this.initMacroChart();
//         }
//       },
//       error: (err) => console.error('Error loading goals:', err)
//     });
    
//     // Cargar expedientes para evolución de peso
//     this.apiService.getPatientRecords(patientId).subscribe({
//       next: (res) => {
//         if (res.success && res.data) {
//           this.initWeightChart(res.data);
//         }
//       },
//       error: (err) => console.error('Error loading records:', err)
//     });
//   }
  
//   getCaloriePercentage(): number {
//     const current = this.todayTotals?.calories || 0;
//     const target = this.dailyGoalCalories || 2000;
//     return Math.min(100, (current / target) * 100);
//   }
  
//   getProteinPercentage(): number {
//     const current = this.todayTotals?.protein || 0;
//     const target = this.dailyGoalProtein || 150;
//     return Math.min(100, (current / target) * 100);
//   }
  
//   getWaterPercentage(): number {
//     const current = this.todayTotals?.water || 0;
//     return Math.min(100, (current / this.waterGoal) * 100);
//   }
  
//   getStepPercentage(): number {
//     return Math.min(100, (this.todaySteps / this.stepGoal) * 100);
//   }
  
//   getLocalTime(): string {
//     return new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
//   }
  
//   getMealIcon(mealType: string): string {
//     const icons: Record<string, string> = {
//       breakfast: '🌅',
//       morningSnack: '🍎',
//       lunch: '🥗',
//       afternoonSnack: '🍌',
//       dinner: '🍽️'
//     };
//     return icons[mealType] || '🍽️';
//   }
  
//   getMealName(mealType: string): string {
//     const names: Record<string, string> = {
//       breakfast: 'Desayuno',
//       morningSnack: 'Media Mañana',
//       lunch: 'Almuerzo',
//       afternoonSnack: 'Merienda',
//       dinner: 'Cena'
//     };
//     return names[mealType] || 'Comida';
//   }
  
//   getRecentMeals(meals: any): { type: string; items: MealItem[]; totalCalories: number }[] {
//     const recent = [];
//     const mealTypes = ['breakfast', 'morningSnack', 'lunch', 'afternoonSnack', 'dinner'];
    
//     for (const type of mealTypes) {
//       if (meals?.[type]?.length) {
//         const items = meals[type] as MealItem[];
//         const totalCalories = items.reduce((sum, item) => sum + (item.calories || 0), 0);
//         recent.push({ type, items, totalCalories });
//       }
//     }
//     return recent.slice(0, 5);
//   }
  
//   private initWeightChart(records: ClinicalRecord[]): void {
//     if (!this.weightChartCanvas) return;
    
//     const dates = records.map(r => new Date(r.recordDate).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }));
//     const weights = records.map(r => r.anthropometry?.weight);
    
//     if (this.weightChart) this.weightChart.destroy();
    
//     this.weightChart = new Chart(this.weightChartCanvas.nativeElement, {
//       type: 'line',
//       data: {
//         labels: dates,
//         datasets: [{
//           label: 'Peso (kg)',
//           data: weights,
//           borderColor: '#4caf50',
//           backgroundColor: 'rgba(76, 175, 80, 0.1)',
//           tension: 0.4,
//           fill: true,
//           pointBackgroundColor: '#4caf50',
//           pointBorderColor: '#fff',
//           pointBorderWidth: 2,
//           pointRadius: 4
//         }]
//       },
//       options: {
//         responsive: true,
//         maintainAspectRatio: true,
//         plugins: { legend: { position: 'top' } }
//       }
//     });
//   }
  
//   private initMacroChart(): void {
//     if (!this.macroChartCanvas) return;
    
//     if (this.macroChart) this.macroChart.destroy();
    
//     this.macroChart = new Chart(this.macroChartCanvas.nativeElement, {
//       type: 'doughnut',
//       data: {
//         labels: ['Proteínas', 'Carbohidratos', 'Grasas'],
//         datasets: [{
//           data: [this.macroPercentages.protein, this.macroPercentages.carbs, this.macroPercentages.fats],
//           backgroundColor: ['#ff9800', '#ffc107', '#4caf50'],
//           borderWidth: 0,
//           hoverOffset: 10
//         }]
//       },
//       options: {
//         responsive: true,
//         maintainAspectRatio: true,
//         plugins: { legend: { position: 'bottom' } },
//         cutout: '60%'
//       }
//     });
//   }
  
//   quickAddWater(): void {
//     const patientId = this.authService.getUserId();
//     if (!patientId) return;
    
//     this.apiService.logWater(patientId, 0.25).subscribe({
//       next: () => this.loadDashboardData(),
//       error: () => this.notificationService.showError('Error al registrar agua')
//     });
//   }
  
//   quickLogWeight(): void {
//     const weight = prompt('Ingresa tu peso actual (kg):');
//     if (weight && !isNaN(parseFloat(weight))) {
//       const patientId = this.authService.getUserId();
//       if (patientId) {
//         this.apiService.logWeight(patientId, parseFloat(weight)).subscribe({
//           next: () => this.loadDashboardData(),
//           error: () => this.notificationService.showError('Error al registrar peso')
//         });
//       }
//     }
//   }
// }