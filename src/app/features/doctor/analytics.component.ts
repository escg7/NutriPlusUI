// src/app/features/doctor/analytics.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import Chart from 'chart.js/auto';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-white rounded-xl shadow-sm p-6">
      <h2 class="text-xl font-bold text-gray-800 mb-4">📊 Análisis Nutricional</h2>
      
      <div class="mb-4">
        <select [(ngModel)]="selectedPatientId" (change)="loadAnalytics()" class="input-field w-64">
          <option value="">Seleccionar paciente</option>
          <option *ngFor="let patient of patients" [value]="patient.id">{{ patient.fullName }}</option>
        </select>
      </div>
      
      <div *ngIf="!selectedPatientId" class="text-center py-8 text-gray-400">
        <p>Selecciona un paciente para ver el análisis</p>
      </div>
      
      <div *ngIf="selectedPatientId && !isLoading">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 class="font-semibold text-gray-700 mb-2">Evolución de Peso</h3>
            <canvas #weightChart></canvas>
          </div>
          <div>
            <h3 class="font-semibold text-gray-700 mb-2">Evolución de IMC</h3>
            <canvas #bmiChart></canvas>
          </div>
        </div>
        
        <div class="mt-6 p-4 bg-gray-50 rounded-lg">
          <h3 class="font-semibold text-gray-700 mb-2">Resumen</h3>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p class="text-sm text-gray-500">Peso actual</p>
              <p class="text-xl font-bold text-primary-600">{{ currentWeight }} kg</p>
            </div>
            <div>
              <p class="text-sm text-gray-500">IMC actual</p>
              <p class="text-xl font-bold text-primary-600">{{ currentBMI | number:'1.1-1' }}</p>
            </div>
            <div>
              <p class="text-sm text-gray-500">Cambio de peso</p>
              <p class="text-xl font-bold" [class.text-green-600]="weightChange < 0" [class.text-red-600]="weightChange > 0">
                {{ weightChange > 0 ? '+' : '' }}{{ weightChange }} kg
              </p>
            </div>
            <div>
              <p class="text-sm text-gray-500">Cumplimiento</p>
              <p class="text-xl font-bold text-primary-600">{{ avgCompliance }}%</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AnalyticsComponent implements OnInit {
  private apiService = inject(ApiService);
  
  patients: any[] = [];
  selectedPatientId = '';
  isLoading = true;
  currentWeight = 0;
  currentBMI = 0;
  weightChange = 0;
  avgCompliance = 0;
  private weightChart: Chart | null = null;
  private bmiChart: Chart | null = null;
  
  ngOnInit(): void {
    this.loadPatients();
  }
  
  loadPatients(): void {
    this.apiService.getMyPatients().subscribe({
      next: (res) => {
        if (res.success) this.patients = res.data || [];
        this.isLoading = false;
      }
    });
  }
  
  loadAnalytics(): void {
    if (!this.selectedPatientId) return;
    this.isLoading = true;
    
    this.apiService.get(`/analytics/patient/${this.selectedPatientId}`).subscribe({
      next: (res) => {
        if (res.success) {
        //   this.currentWeight = res.data.currentWeight;--revisar estas 5 lineas
        //   this.currentBMI = res.data.currentBMI;
        //   this.weightChange = res.data.weightChange;
        //   this.avgCompliance = res.data.avgCompliance;
        //   this.initCharts(res.data.weightHistory, res.data.bmiHistory);
        }
        this.isLoading = false;
      }
    });
  }
  
  initCharts(weightData: any[], bmiData: any[]): void {
    // Implementar gráficos
  }
}