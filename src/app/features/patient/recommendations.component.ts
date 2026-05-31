// src/app/features/patient/recommendations.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-recommendations',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-xl shadow-sm p-6">
      <h2 class="text-xl font-bold text-gray-800 mb-4">💡 Recomendaciones Personalizadas</h2>
      
      <div *ngIf="isLoading" class="text-center py-8">
        <div class="spinner mx-auto"></div>
        <p class="text-gray-500 mt-2">Cargando recomendaciones...</p>
      </div>
      
      <div *ngIf="!isLoading && recommendations.length === 0" class="text-center py-8 text-gray-400">
        <p>No hay recomendaciones disponibles</p>
      </div>
      
      <div class="space-y-4">
        <div *ngFor="let rec of recommendations" class="p-4 border rounded-lg">
          <div class="flex items-start space-x-3">
            <span class="text-2xl">{{ rec.icon }}</span>
            <div>
              <h3 class="font-semibold text-gray-800">{{ rec.title }}</h3>
              <p class="text-gray-600 mt-1">{{ rec.description }}</p>
            </div>
          </div>
        </div>
      </div>
      
      <div class="mt-6 p-4 bg-primary-50 rounded-lg">
        <h3 class="font-semibold text-primary-800 mb-2">📋 Recomendaciones Generales</h3>
        <ul class="list-disc list-inside space-y-1 text-sm text-primary-700">
          <li>🥗 Consume al menos 5 porciones de frutas y verduras al día</li>
          <li>💧 Bebe 2-3 litros de agua diariamente</li>
          <li>🍽️ Realiza 4-5 comidas al día sin saltarte ninguna</li>
          <li>🏃‍♂️ Realiza al menos 30 minutos de actividad física diaria</li>
          <li>😴 Duerme 7-8 horas diarias</li>
        </ul>
      </div>
    </div>
  `
})
export class RecommendationsComponent implements OnInit {
  private apiService = inject(ApiService);
  private authService = inject(AuthService);
  
  recommendations: any[] = [];
  isLoading = true;
  
  ngOnInit(): void {
    const patientId = this.authService.getUserId();
    
    this.apiService.get(`/nutrition/recommendations/${patientId}`).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.recommendations = [
            // { icon: '🥗', title: 'Alimentación Balanceada', description: res.data.dietaryRecommendations || 'Mantén una dieta variada y equilibrada' },--revisar esta linea  
            { icon: '💧', title: 'Hidratación', description: 'Mantén una ingesta adecuada de agua durante el día' },
            { icon: '🏃', title: 'Actividad Física', description: 'Incorpora ejercicio regular a tu rutina diaria' }
          ];
        }
        this.isLoading = false;
      },
      error: () => this.isLoading = false
    });
  }
}