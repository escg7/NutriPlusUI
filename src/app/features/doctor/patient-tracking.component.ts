// src/app/features/doctor/patient-tracking.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import Chart from 'chart.js/auto';

@Component({
  selector: 'app-patient-tracking',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="max-w-6xl mx-auto space-y-6">
      <div class="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-6 text-white">
        <h1 class="text-2xl font-bold">📊 Seguimiento del Paciente</h1>
        <p class="text-primary-100 mt-1">{{ patientName }}</p>
      </div>
      
      <div *ngIf="isLoading" class="bg-white rounded-xl shadow-sm p-12 text-center">
        <div class="spinner mx-auto"></div>
        <p class="text-gray-500 mt-2">Cargando datos...</p>
      </div>
      
      <div *ngIf="!isLoading" class="space-y-6">
        <!-- Resumen de cumplimiento -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div class="bg-white rounded-xl shadow-sm p-4 text-center">
            <p class="text-2xl font-bold text-primary-600">{{ stats.compliance || 0 }}%</p>
            <p class="text-xs text-gray-500">Cumplimiento</p>
          </div>
          <div class="bg-white rounded-xl shadow-sm p-4 text-center">
            <p class="text-2xl font-bold text-blue-600">{{ stats.daysTracked || 0 }}</p>
            <p class="text-xs text-gray-500">Días registrados</p>
          </div>
          <div class="bg-white rounded-xl shadow-sm p-4 text-center">
            <p class="text-2xl font-bold text-green-600">{{ stats.totalMeals || 0 }}</p>
            <p class="text-xs text-gray-500">Comidas registradas</p>
          </div>
          <div class="bg-white rounded-xl shadow-sm p-4 text-center">
            <p class="text-2xl font-bold text-cyan-600">{{ stats.totalWater || 0 }} L</p>
            <p class="text-xs text-gray-500">Agua consumida</p>
          </div>
        </div>
        
        <!-- Gráficos -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="bg-white rounded-xl shadow-sm p-6">
            <h3 class="font-semibold text-gray-700 mb-3">⚖️ Evolución de Peso</h3>
            <canvas #weightChart></canvas>
          </div>
          <div class="bg-white rounded-xl shadow-sm p-6">
            <h3 class="font-semibold text-gray-700 mb-3">📈 Cumplimiento Diario</h3>
            <canvas #complianceChart></canvas>
          </div>
        </div>
        
        <!-- Comidas Recientes -->
        <div class="bg-white rounded-xl shadow-sm p-6">
          <h3 class="font-semibold text-gray-700 mb-3">🍽️ Comidas Recientes</h3>
          <div class="space-y-3">
            <div *ngFor="let meal of recentMeals" class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <div>
                <p class="font-medium">{{ meal.date | date:'dd/MM/yyyy' }} - {{ meal.mealType }}</p>
                <p class="text-sm text-gray-500">{{ meal.foods }}</p>
              </div>
              <p class="font-semibold">{{ meal.calories }} kcal</p>
            </div>
            <div *ngIf="recentMeals.length === 0" class="text-center text-gray-400 py-4">
              No hay registros de comidas
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class PatientTrackingComponent implements OnInit {
  private apiService = inject(ApiService);
  private route = inject(ActivatedRoute);
  
  patientId: string = '';
  patientName: string = '';
  stats: any = {};
  recentMeals: any[] = [];
  isLoading = true;
  
  private weightChart: Chart | null = null;
  private complianceChart: Chart | null = null;
  
  ngOnInit(): void {
    this.patientId = this.route.snapshot.paramMap.get('id') || '';
    this.loadData();
    this.loadPatientInfo();
  }
  
  loadPatientInfo(): void {
    this.apiService.getPatientById(this.patientId).subscribe({
      next: (res) => {
        if (res.success) this.patientName = res.data.fullName;
      }
    });
  }
  
  loadData(): void {
    this.apiService.get(`/tracking/patient/${this.patientId}/doctor-summary`).subscribe({
      next: (res) => {
        if (res.success) {
        //   this.stats = res.data.stats;
        //   this.recentMeals = res.data.recentMeals;
        //   this.initCharts(res.data.weightHistory, res.data.complianceHistory);
        }
        this.isLoading = false;
      },
      error: () => this.isLoading = false
    });
  }
  
  initCharts(weightData: any[], complianceData: any[]): void {
    // Implementar gráficos
  }
}