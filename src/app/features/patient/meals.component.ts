// src/app/features/patient/meals.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { GeolocationService } from '../../core/services/geolocation.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-meals',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-white rounded-xl shadow-sm p-6">
      <h2 class="text-xl font-bold text-gray-800 mb-4">🍽️ Registrar Comida</h2>
      
      <div class="mb-4">
        <label class="input-label">Fecha</label>
        <input type="date" [(ngModel)]="selectedDate" class="input-field" (change)="loadMeals()">
      </div>
      
      <div class="space-y-4">
        <div *ngFor="let meal of mealTypes" class="border rounded-lg overflow-hidden">
          <div class="bg-gray-50 px-4 py-2 font-medium flex justify-between items-center cursor-pointer" (click)="toggleMeal(meal.key)">
            <span>{{ meal.icon }} {{ meal.name }}</span>
            <span>{{ isMealOpen[meal.key] ? '▲' : '▼' }}</span>
          </div>
          
          <div *ngIf="isMealOpen[meal.key]" class="p-3">
            <div *ngFor="let item of currentMeals[meal.key] || []" class="flex justify-between items-center py-2 border-b">
              <div>
                <p class="font-medium">{{ item.foodName }}</p>
                <p class="text-xs text-gray-500">{{ item.portion }} - {{ item.calories }} kcal</p>
              </div>
              <button (click)="removeFood(meal.key, item)" class="text-red-500 text-sm">Eliminar</button>
            </div>
            
            <div class="mt-3 flex gap-2">
              <input type="text" [(ngModel)]="searchTerm" placeholder="Buscar alimento..." class="input-field flex-1">
              <button (click)="searchFoods()" class="btn-primary">Buscar</button>
            </div>
            
            <div *ngIf="searchResults.length > 0" class="mt-2 border rounded-lg max-h-40 overflow-y-auto">
              <div *ngFor="let food of searchResults" class="p-2 hover:bg-gray-50 cursor-pointer border-b" (click)="addFood(meal.key, food)">
                <p class="font-medium">{{ food.name }}</p>
                <p class="text-xs text-gray-500">{{ food.composition?.calories }} kcal/100g</p>
              </div>
            </div>
            
            <div class="mt-3">
              <p class="text-sm text-gray-500">O añade personalizado:</p>
              <div class="flex gap-2 mt-1">
                <input type="text" [(ngModel)]="customFood.name" placeholder="Nombre" class="input-field flex-1">
                <input type="number" [(ngModel)]="customFood.grams" placeholder="Gramos" class="input-field w-24">
                <input type="number" [(ngModel)]="customFood.calories" placeholder="Kcal" class="input-field w-24">
                <button (click)="addCustomFood(meal.key)" class="btn-primary">+</button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="mt-4 pt-4 border-t">
        <h3 class="font-semibold">Resumen del Día</h3>
        <div class="grid grid-cols-4 gap-2 mt-2 text-center">
          <div class="bg-primary-50 p-2 rounded">
            <p class="text-2xl font-bold text-primary-600">{{ dailyTotals.calories }}</p>
            <p class="text-xs">kcal</p>
          </div>
          <div class="bg-blue-50 p-2 rounded">
            <p class="text-2xl font-bold text-blue-600">{{ dailyTotals.protein }}g</p>
            <p class="text-xs">Proteína</p>
          </div>
          <div class="bg-yellow-50 p-2 rounded">
            <p class="text-2xl font-bold text-yellow-600">{{ dailyTotals.carbs }}g</p>
            <p class="text-xs">Carbos</p>
          </div>
          <div class="bg-green-50 p-2 rounded">
            <p class="text-2xl font-bold text-green-600">{{ dailyTotals.fats }}g</p>
            <p class="text-xs">Grasas</p>
          </div>
        </div>
        <button (click)="saveMeals()" class="btn-primary w-full mt-3">Guardar Comidas</button>
      </div>
    </div>
  `
})
export class MealsComponent implements OnInit {
  private apiService = inject(ApiService);
  private authService = inject(AuthService);
  private geolocationService = inject(GeolocationService);
  private notificationService = inject(NotificationService);
  
  selectedDate = new Date().toISOString().split('T')[0];
  currentMeals: any = { breakfast: [], morningSnack: [], lunch: [], afternoonSnack: [], dinner: [] };
  dailyTotals = { calories: 0, protein: 0, carbs: 0, fats: 0 };
  isMealOpen: any = { breakfast: true, lunch: true, dinner: true, morningSnack: false, afternoonSnack: false };
  
  mealTypes = [
    { key: 'breakfast', name: 'Desayuno', icon: '🌅' },
    { key: 'morningSnack', name: 'Media Mañana', icon: '🍎' },
    { key: 'lunch', name: 'Almuerzo', icon: '🥗' },
    { key: 'afternoonSnack', name: 'Merienda', icon: '🍌' },
    { key: 'dinner', name: 'Cena', icon: '🍽️' }
  ];
  
  searchTerm = '';
  searchResults: any[] = [];
  customFood = { name: '', grams: 100, calories: 0 };
  
  ngOnInit(): void {
    this.loadMeals();
  }
  
  loadMeals(): void {
    const patientId = this.authService.getUserId();
    this.apiService.get(`/tracking/patient/${patientId}/history?date=${this.selectedDate}`).subscribe({
      next: (res) => {
        if (res.success && res.data) {
        //   this.currentMeals = res.data.meals || { breakfast: [], morningSnack: [], lunch: [], afternoonSnack: [], dinner: [] };
        //   this.dailyTotals = res.data.totals || { calories: 0, protein: 0, carbs: 0, fats: 0 };--Revisar estas dos lineas
        }
      }
    });
  }
  
  toggleMeal(mealKey: string): void {
    this.isMealOpen[mealKey] = !this.isMealOpen[mealKey];
  }
  
  searchFoods(): void {
    if (this.searchTerm.length < 2) return;
    
    this.geolocationService.getUserLocation().subscribe(location => {
      this.apiService.searchFoods(this.searchTerm, location?.countryCode).subscribe({
        next: (res) => { if (res.success) this.searchResults = res.data; }
      });
    });
  }
  
  addFood(mealKey: string, food: any): void {
    const grams = 100;
    const item = {
      foodName: food.name,
      portion: `${grams}g`,
      grams: grams,
      calories: food.composition?.calories || 0,
      protein: food.composition?.protein || 0,
      carbs: food.composition?.carbs || 0,
      fats: food.composition?.fats || 0
    };
    
    this.currentMeals[mealKey].push(item);
    this.updateTotals();
    this.searchResults = [];
    this.searchTerm = '';
  }
  
  addCustomFood(mealKey: string): void {
    if (!this.customFood.name) return;
    
    const item = {
      foodName: this.customFood.name,
      portion: `${this.customFood.grams}g`,
      grams: this.customFood.grams,
      calories: this.customFood.calories,
      protein: 0,
      carbs: 0,
      fats: 0,
      customFood: true
    };
    
    this.currentMeals[mealKey].push(item);
    this.updateTotals();
    this.customFood = { name: '', grams: 100, calories: 0 };
  }
  
  removeFood(mealKey: string, item: any): void {
    const index = this.currentMeals[mealKey].indexOf(item);
    if (index !== -1) {
      this.currentMeals[mealKey].splice(index, 1);
      this.updateTotals();
    }
  }
  
  updateTotals(): void {
    let total = { calories: 0, protein: 0, carbs: 0, fats: 0 };
    for (const meal of Object.values(this.currentMeals)) {
      for (const item of meal as any[]) {
        total.calories += item.calories || 0;
        total.protein += item.protein || 0;
        total.carbs += item.carbs || 0;
        total.fats += item.fats || 0;
      }
    }
    this.dailyTotals = total;
  }
  
  saveMeals(): void {
    const patientId = this.authService.getUserId();
    const mealPlan = {
      date: this.selectedDate,
      meals: this.currentMeals,
      totals: this.dailyTotals
    };
    
    this.apiService.post(`/tracking/patient/${patientId}/meals`, mealPlan).subscribe({
      next: () => this.notificationService.showSuccess('Comidas guardadas'),
      error: () => this.notificationService.showError('Error al guardar')
    });
  }
}