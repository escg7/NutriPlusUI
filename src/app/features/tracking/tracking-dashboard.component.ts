// src/app/features/tracking/tracking-dashboard.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { GeolocationService } from '../../core/services/geolocation.service';
import { SyncService } from '../../core/services/sync.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-tracking-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <!-- Header -->
      <div class="flex justify-between items-center">
        <h2 class="text-2xl font-bold text-gray-800">📝 Seguimiento Diario</h2>
        <div class="flex items-center space-x-2">
          <button (click)="prevDay()" class="p-2 rounded-full hover:bg-gray-200">◀</button>
          <span class="font-medium">{{ currentDate | date:'EEEE, d MMMM' }}</span>
          <button (click)="nextDay()" class="p-2 rounded-full hover:bg-gray-200" [disabled]="isFutureDate">▶</button>
        </div>
      </div>
      
      <!-- Progress Summary -->
      <div class="grid grid-cols-2 gap-4" *ngIf="todayData">
        <div class="card p-4">
          <div class="flex items-center justify-between mb-2">
            <span class="text-gray-600">Calorías</span>
            <span class="text-2xl">🔥</span>
          </div>
          <p class="text-2xl font-bold">{{ todayData.totals?.calories || 0 }} <span class="text-sm font-normal text-gray-400">/ {{ dailyTarget?.calories || 2000 }} kcal</span></p>
          <div class="mt-2 w-full bg-gray-200 rounded-full h-2">
            <div class="bg-primary-500 rounded-full h-2" [style.width.%]="getCaloriePercentage()"></div>
          </div>
        </div>
        
        <div class="card p-4">
          <div class="flex items-center justify-between mb-2">
            <span class="text-gray-600">Agua</span>
            <span class="text-2xl">💧</span>
          </div>
          <p class="text-2xl font-bold">{{ todayData.totals?.water || 0 }} <span class="text-sm font-normal text-gray-400">/ 2.5 L</span></p>
          <div class="mt-2 w-full bg-gray-200 rounded-full h-2">
            <div class="bg-blue-500 rounded-full h-2" [style.width.%]="getWaterPercentage()"></div>
          </div>
        </div>
      </div>
      
      <!-- Meals Section -->
      <div class="space-y-3">
        <h3 class="font-semibold text-gray-800">🍽️ Mis Comidas</h3>
        
        <div *ngFor="let meal of mealTypes" class="card overflow-hidden">
          <div class="bg-gray-50 p-3 flex items-center justify-between cursor-pointer" (click)="openMealModal(meal.key)">
            <div class="flex items-center space-x-3">
              <span class="text-2xl">{{ meal.icon }}</span>
              <span class="font-medium">{{ meal.name }}</span>
              <span class="text-xs text-gray-500">{{ getMealTime(meal.key) }}</span>
            </div>
            <span class="text-gray-400">+</span>
          </div>
          <div class="p-3 space-y-2">
            <div *ngFor="let item of todayData?.meals?.[meal.key]" class="flex justify-between text-sm">
              <span>{{ item.foodName }}</span>
              <span class="text-gray-500">{{ item.portion }} - {{ item.calories }} kcal</span>
            </div>
            <div *ngIf="!todayData?.meals?.[meal.key]?.length" class="text-center text-gray-400 text-sm py-2">
              No hay alimentos registrados
            </div>
          </div>
        </div>
      </div>
      
      <!-- Wellbeing -->
      <div class="card p-4">
        <h3 class="font-semibold text-gray-800 mb-3">😊 ¿Cómo te sientes?</h3>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="text-sm text-gray-600">Hambre (1-5)</label>
            <input type="range" min="1" max="5" [(ngModel)]="wellbeing.hungerLevel" class="w-full">
            <span class="text-sm">{{ wellbeing.hungerLevel }}/5</span>
          </div>
          <div>
            <label class="text-sm text-gray-600">Energía (1-5)</label>
            <input type="range" min="1" max="5" [(ngModel)]="wellbeing.energyLevel" class="w-full">
            <span class="text-sm">{{ wellbeing.energyLevel }}/5</span>
          </div>
          <div>
            <label class="text-sm text-gray-600">Estado de ánimo</label>
            <select [(ngModel)]="wellbeing.mood" class="input-field text-sm">
              <option value="bad">😞 Malo</option>
              <option value="normal">😐 Normal</option>
              <option value="good">🙂 Bueno</option>
              <option value="excellent">😁 Excelente</option>
            </select>
          </div>
          <div>
            <label class="text-sm text-gray-600">Sueño (horas)</label>
            <input type="number" step="0.5" [(ngModel)]="wellbeing.sleepHours" class="input-field text-sm">
          </div>
        </div>
        <button (click)="saveWellbeing()" class="btn-primary w-full mt-4">Guardar Bienestar</button>
      </div>
      
      <!-- Quick Water -->
      <div class="card p-4">
        <h3 class="font-semibold text-gray-800 mb-3">💧 Registrar Agua</h3>
        <div class="flex gap-2">
          <button *ngFor="let amount of [0.25, 0.5, 0.75, 1]" (click)="logWater(amount)" class="flex-1 py-2 border rounded-lg hover:bg-blue-50 transition-colors">
            +{{ amount }}L
          </button>
          <button (click)="customWater()" class="px-4 py-2 border rounded-lg hover:bg-gray-50">📝</button>
        </div>
      </div>
    </div>
    
    <!-- Meal Modal -->
    <div *ngIf="showMealModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-end z-50" (click)="closeModal()">
      <div class="bg-white w-full rounded-t-2xl max-h-[80vh] overflow-hidden" (click)="$event.stopPropagation()">
        <div class="p-4 border-b flex justify-between items-center">
          <h3 class="font-semibold">{{ selectedMeal?.name }}</h3>
          <button (click)="closeModal()" class="text-gray-500 text-2xl">✕</button>
        </div>
        <div class="p-4 overflow-y-auto max-h-[60vh]">
          <input type="text" placeholder="Buscar alimento..." class="input-field mb-4" [(ngModel)]="foodSearch" (input)="searchFoods()">
          <div class="space-y-2">
            <div *ngFor="let food of searchResults" class="flex justify-between items-center p-3 bg-gray-50 rounded-lg cursor-pointer" (click)="addFoodToMeal(food)">
              <div>
                <p class="font-medium">{{ food.name }}</p>
                <p class="text-xs text-gray-500">{{ food.composition?.calories }} kcal/100g</p>
              </div>
              <button class="text-primary-600">+ Agregar</button>
            </div>
          </div>
          <div class="mt-4 pt-4 border-t">
            <p class="text-sm text-gray-500 mb-2">O añade un alimento personalizado:</p>
            <div class="flex gap-2">
              <input type="text" placeholder="Nombre" class="input-field text-sm" [(ngModel)]="customFood.name">
              <input type="number" placeholder="Gramos" class="input-field text-sm w-24" [(ngModel)]="customFood.grams">
              <button (click)="addCustomFood()" class="btn-primary px-4">Añadir</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class TrackingDashboardComponent implements OnInit {
  private apiService = inject(ApiService);
  private authService = inject(AuthService);
  private geolocationService = inject(GeolocationService);
  private syncService = inject(SyncService);
  private notificationService = inject(NotificationService);
  
  currentDate = new Date();
  todayData: any = null;
  dailyTarget: any = null;
  mealTimes: any = {};
  
  mealTypes = [
    { key: 'breakfast', name: 'Desayuno', icon: '🌅' },
    { key: 'morningSnack', name: 'Media Mañana', icon: '🍎' },
    { key: 'lunch', name: 'Almuerzo', icon: '🥗' },
    { key: 'afternoonSnack', name: 'Merienda', icon: '🍌' },
    { key: 'dinner', name: 'Cena', icon: '🍽️' }
  ];
  
  wellbeing = { hungerLevel: 3, energyLevel: 3, mood: 'normal', sleepHours: 7 };
  
  showMealModal = false;
  selectedMeal: any = null;
  foodSearch = '';
  searchResults: any[] = [];
  customFood = { name: '', grams: 100 };
  
  ngOnInit(): void {
    this.loadMealTimes();
    this.loadData();
  }
  
  async loadMealTimes(): Promise<void> {
    const location = await this.geolocationService.getUserLocation().toPromise();
    this.mealTimes = location?.mealTimes || { breakfast: '08:00', lunch: '14:00', dinner: '20:00' };
  }
  
  loadData(): void {
    const patientId = this.authService.getUserId();
    if (!patientId) return;
    
    this.apiService.getTodayTracking(patientId).subscribe({
      next: (res) => {
        if (res.success) this.todayData = res.data;
      },
      error: () => this.notificationService.showError('Error al cargar datos')
    });
    
    this.apiService.getFoodRecommendations(patientId).subscribe({
      next: (res) => {
        if (res.success) this.dailyTarget = res.data?.macroTargets;
      }
    });
  }
  
  getMealTime(mealKey: string): string {
    const times: Record<string, string> = {
      breakfast: this.mealTimes.breakfast?.split('-')[0] || '08:00',
      morningSnack: '10:30',
      lunch: this.mealTimes.lunch?.split('-')[0] || '14:00',
      afternoonSnack: '17:00',
      dinner: this.mealTimes.dinner?.split('-')[0] || '20:00'
    };
    return times[mealKey] || '';
  }
  
  getCaloriePercentage(): number {
    const current = this.todayData?.totals?.calories || 0;
    const target = this.dailyTarget?.totalCalories || 2000;
    return Math.min(100, (current / target) * 100);
  }
  
  getWaterPercentage(): number {
    const current = this.todayData?.totals?.water || 0;
    return Math.min(100, (current / 2.5) * 100);
  }
  
  async saveWellbeing(): Promise<void> {
    const patientId = this.authService.getUserId();
    if (!patientId) return;
    
    this.apiService.logWellbeing(patientId, this.wellbeing).subscribe({
      next: () => this.notificationService.showSuccess('Bienestar guardado'),
      error: async () => {
        await this.syncService.saveWellbeingOffline(patientId, this.wellbeing);
        this.notificationService.showInfo('Guardado localmente (offline)');
      }
    });
  }
  
  async logWater(liters: number): Promise<void> {
    const patientId = this.authService.getUserId();
    if (!patientId) return;
    
    this.apiService.logWater(patientId, liters).subscribe({
      next: () => this.loadData(),
      error: async () => {
        await this.syncService.saveWaterOffline(patientId, liters);
        this.notificationService.showInfo('Guardado localmente (offline)');
        this.loadData();
      }
    });
  }
  
  customWater(): void {
    const liters = prompt('Cantidad de agua (L):');
    if (liters && !isNaN(parseFloat(liters))) {
      this.logWater(parseFloat(liters));
    }
  }
  
  openMealModal(meal: any): void {
    this.selectedMeal = meal;
    this.showMealModal = true;
    this.foodSearch = '';
    this.searchResults = [];
  }
  
  async searchFoods(): Promise<void> {
    if (this.foodSearch.length < 2) return;
    
    const location = await this.geolocationService.getUserLocation().toPromise();
    this.apiService.searchFoods(this.foodSearch, location?.countryCode).subscribe({
      next: (res) => {
        if (res.success) this.searchResults = res.data;
      }
    });
  }
  
  async addFoodToMeal(food: any): Promise<void> {
    const patientId = this.authService.getUserId();
    if (!patientId || !this.selectedMeal) return;
    
    const grams = 100;
    const mealData = {
      mealType: this.selectedMeal.key,
      items: [{
        foodName: food.name,
        portion: `${grams}g`,
        grams: grams,
        calories: food.composition?.calories,
        protein: food.composition?.protein,
        carbs: food.composition?.carbs,
        fats: food.composition?.fats
      }]
    };
    
    this.apiService.logMeal(patientId, mealData).subscribe({
      next: () => {
        this.loadData();
        this.closeModal();
        this.notificationService.showSuccess('Comida registrada');
      },
      error: async () => {
        await this.syncService.saveMealOffline(patientId, mealData);
        this.closeModal();
        this.notificationService.showInfo('Guardado localmente (offline)');
        this.loadData();
      }
    });
  }
  
  async addCustomFood(): Promise<void> {
    if (!this.customFood.name || this.customFood.grams <= 0) return;
    
    const patientId = this.authService.getUserId();
    if (!patientId || !this.selectedMeal) return;
    
    const mealData = {
      mealType: this.selectedMeal.key,
      items: [{
        foodName: this.customFood.name,
        portion: `${this.customFood.grams}g`,
        grams: this.customFood.grams,
        customFood: true
      }]
    };
    
    this.apiService.logMeal(patientId, mealData).subscribe({
      next: () => {
        this.loadData();
        this.closeModal();
        this.customFood = { name: '', grams: 100 };
        this.notificationService.showSuccess('Comida registrada');
      },
      error: async () => {
        await this.syncService.saveMealOffline(patientId, mealData);
        this.closeModal();
        this.customFood = { name: '', grams: 100 };
        this.notificationService.showInfo('Guardado localmente (offline)');
        this.loadData();
      }
    });
  }
  
  prevDay(): void {
    this.currentDate.setDate(this.currentDate.getDate() - 1);
    this.loadData();
  }
  
  nextDay(): void {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    if (this.currentDate < tomorrow) {
      this.currentDate.setDate(this.currentDate.getDate() + 1);
      this.loadData();
    }
  }
  
  get isFutureDate(): boolean {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return this.currentDate > today;
  }
  
  closeModal(): void {
    this.showMealModal = false;
    this.selectedMeal = null;
  }
}