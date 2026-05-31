// src/app/features/patient/prescription.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-prescription',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="max-w-4xl mx-auto space-y-6">
      <!-- Header -->
      <div class="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-6 text-white">
        <div class="flex justify-between items-start">
          <div>
            <h1 class="text-2xl font-bold">📋 Plan Nutricional</h1>
            <p class="text-primary-100 mt-1">Personalizado según tus objetivos</p>
          </div>
          <div *ngIf="prescription" class="bg-white/20 rounded-lg px-3 py-1 text-sm">
            Válido hasta: {{ prescription.validUntil | date:'dd/MM/yyyy' }}
          </div>
        </div>
      </div>
      
      <div *ngIf="isLoading" class="text-center py-12">
        <div class="spinner mx-auto"></div>
        <p class="text-gray-500 mt-4">Cargando tu plan nutricional...</p>
      </div>
      
      <div *ngIf="!isLoading && !prescription" class="bg-white rounded-xl shadow-sm p-8 text-center">
        <div class="text-6xl mb-4">📋</div>
        <h3 class="text-lg font-semibold text-gray-800">No tienes un plan activo</h3>
        <p class="text-gray-500 mt-2">Consulta con tu nutricionista para obtener un plan personalizado</p>
        <button (click)="requestPrescription()" class="btn-primary mt-4">Solicitar Plan</button>
      </div>
      
      <div *ngIf="prescription" class="space-y-6">
        <!-- Metas Diarias -->
        <div class="bg-white rounded-xl shadow-sm p-6">
          <h2 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <span class="text-2xl mr-2">🎯</span> Metas Diarias
          </h2>
          <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div class="text-center p-3 bg-primary-50 rounded-xl">
              <p class="text-2xl font-bold text-primary-600">{{ prescription.macroTargets?.totalCalories || 0 }}</p>
              <p class="text-xs text-gray-600">Calorías</p>
            </div>
            <div class="text-center p-3 bg-blue-50 rounded-xl">
              <p class="text-2xl font-bold text-blue-600">{{ prescription.macroTargets?.proteinGrams || 0 }}g</p>
              <p class="text-xs text-gray-600">Proteínas</p>
            </div>
            <div class="text-center p-3 bg-yellow-50 rounded-xl">
              <p class="text-2xl font-bold text-yellow-600">{{ prescription.macroTargets?.carbsGrams || 0 }}g</p>
              <p class="text-xs text-gray-600">Carbohidratos</p>
            </div>
            <div class="text-center p-3 bg-orange-50 rounded-xl">
              <p class="text-2xl font-bold text-orange-600">{{ prescription.macroTargets?.fatsGrams || 0 }}g</p>
              <p class="text-xs text-gray-600">Grasas</p>
            </div>
            <div class="text-center p-3 bg-green-50 rounded-xl">
              <p class="text-2xl font-bold text-green-600">{{ prescription.macroTargets?.fiberGrams || 0 }}g</p>
              <p class="text-xs text-gray-600">Fibra</p>
            </div>
          </div>
        </div>
        
        <!-- Plan de Comidas -->
        <div class="bg-white rounded-xl shadow-sm p-6">
          <h2 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <span class="text-2xl mr-2">🍽️</span> Plan de Comidas
          </h2>
          
          <div class="space-y-4">
            <div *ngFor="let meal of mealTypes" class="border rounded-xl overflow-hidden">
              <div class="flex justify-between items-center p-4 bg-gray-50 cursor-pointer" (click)="toggleMeal(meal.key)">
                <div class="flex items-center space-x-3">
                  <span class="text-2xl">{{ meal.icon }}</span>
                  <span class="font-medium">{{ meal.name }}</span>
                  <span class="text-xs text-gray-500">{{ getMealTime(meal.key) }}</span>
                </div>
                <svg class="w-5 h-5 text-gray-400 transition-transform" [class.rotate-180]="isMealOpen[meal.key]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                </svg>
              </div>
              
              <div *ngIf="isMealOpen[meal.key]" class="divide-y">
                <div *ngFor="let item of prescription.dailyMealPlan?.[meal.key]" class="p-4 hover:bg-gray-50">
                  <div class="flex justify-between items-start">
                    <div class="flex-1">
                      <p class="font-medium text-gray-800">{{ item.foodName }}</p>
                      <div class="flex flex-wrap gap-3 mt-1">
                        <span class="text-xs text-gray-500">{{ item.portion }}</span>
                        <span class="text-xs text-gray-500">{{ item.calories }} kcal</span>
                        <span class="text-xs text-gray-500">🥩 {{ item.protein }}g</span>
                        <span class="text-xs text-gray-500">🍚 {{ item.carbs }}g</span>
                        <span class="text-xs text-gray-500">🧈 {{ item.fats }}g</span>
                      </div>
                    </div>
                    <button (click)="logFood(meal.key, item)" class="text-primary-600 text-sm hover:underline">Registrar</button>
                  </div>
                </div>
                <div *ngIf="!prescription.dailyMealPlan?.[meal.key]?.length" class="p-4 text-center text-gray-400">
                  No hay alimentos sugeridos para {{ meal.name | lowercase }}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Restricciones y Recomendaciones -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="bg-white rounded-xl shadow-sm p-6">
            <h3 class="font-semibold text-gray-800 mb-3 flex items-center">
              <span class="text-xl mr-2">🚫</span> Restricciones
            </h3>
            <ul class="space-y-2">
              <li *ngFor="let restriction of prescription.restrictions" class="flex items-start space-x-2 text-sm text-gray-600">
                <span class="text-red-500">•</span>
                <span>{{ restriction }}</span>
              </li>
              <li *ngIf="!prescription.restrictions?.length" class="text-sm text-gray-400">No hay restricciones específicas</li>
            </ul>
          </div>
          
          <div class="bg-white rounded-xl shadow-sm p-6">
            <h3 class="font-semibold text-gray-800 mb-3 flex items-center">
              <span class="text-xl mr-2">💡</span> Recomendaciones
            </h3>
            <ul class="space-y-2">
              <li *ngFor="let rec of prescription.recommendations" class="flex items-start space-x-2 text-sm text-gray-600">
                <span class="text-green-500">✓</span>
                <span>{{ rec }}</span>
              </li>
              <li *ngIf="!prescription.recommendations?.length" class="text-sm text-gray-400">No hay recomendaciones adicionales</li>
            </ul>
          </div>
        </div>
        
        <!-- Suplementos -->
        <div *ngIf="prescription.supplements?.length" class="bg-white rounded-xl shadow-sm p-6">
          <h3 class="font-semibold text-gray-800 mb-3 flex items-center">
            <span class="text-xl mr-2">💊</span> Suplementos Recomendados
          </h3>
          <ul class="space-y-2">
            <li *ngFor="let sup of prescription.supplements" class="flex items-start space-x-2 text-sm text-gray-600">
              <span class="text-primary-500">•</span>
              <span>{{ sup }}</span>
            </li>
          </ul>
        </div>
        
        <!-- Nota del Nutricionista -->
        <div *ngIf="prescription.notes" class="bg-blue-50 rounded-xl p-4">
          <p class="text-sm text-blue-700">
            <span class="font-semibold">📝 Nota del nutricionista:</span> {{ prescription.notes }}
          </p>
        </div>
      </div>
    </div>
  `
})
export class PrescriptionComponent implements OnInit {
  private apiService = inject(ApiService);
  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);
  
  prescription: any = null;
  isLoading = true;
  
  isMealOpen: any = { breakfast: true, lunch: true, dinner: true, morningSnack: false, afternoonSnack: false };
  
  mealTypes = [
    { key: 'breakfast', name: 'Desayuno', icon: '🌅' },
    { key: 'morningSnack', name: 'Media Mañana', icon: '🍎' },
    { key: 'lunch', name: 'Almuerzo', icon: '🥗' },
    { key: 'afternoonSnack', name: 'Merienda', icon: '🍌' },
    { key: 'dinner', name: 'Cena', icon: '🍽️' }
  ];
  
  ngOnInit(): void {
    this.loadPrescription();
  }
  
  loadPrescription(): void {
    const patientId = this.authService.getUserId();
    if (!patientId) return;
    
    this.apiService.getFoodRecommendations(patientId).subscribe({
      next: (res) => {
        if (res.success) this.prescription = res.data;
        this.isLoading = false;
      },
      error: () => this.isLoading = false
    });
  }
  
  toggleMeal(mealKey: string): void {
    this.isMealOpen[mealKey] = !this.isMealOpen[mealKey];
  }
  
  getMealTime(mealKey: string): string {
    const times: Record<string, string> = {
      breakfast: '08:00 - 09:00',
      morningSnack: '10:30 - 11:00',
      lunch: '13:00 - 14:00',
      afternoonSnack: '17:00 - 17:30',
      dinner: '20:00 - 21:00'
    };
    return times[mealKey] || '';
  }
  
  logFood(mealType: string, food: any): void {
    const patientId = this.authService.getUserId();
    const mealData = {
      mealType,
      items: [{
        foodName: food.foodName,
        portion: food.portion,
        grams: food.grams,
        calories: food.calories,
        protein: food.protein,
        carbs: food.carbs,
        fats: food.fats
      }]
    };
    
    // this.apiService.logMeal(patientId, mealData).subscribe({
    //   next: () => this.notificationService.showSuccess(`✓ ${food.foodName} registrado`),
    //   error: () => this.notificationService.showError('Error al registrar')
    // });--Revisar esta parte
  }
  
  requestPrescription(): void {
    this.notificationService.showInfo('Tu solicitud ha sido enviada. Un nutricionista te contactará pronto.');
  }
}