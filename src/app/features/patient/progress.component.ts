// src/app/features/patient/progress.component.ts (Mejorado)
import { Component, OnInit, inject, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import Chart from 'chart.js/auto';

@Component({
  selector: 'app-progress',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="max-w-6xl mx-auto space-y-6">
      <!-- Header -->
      <div class="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-6 text-white">
        <h1 class="text-2xl font-bold">📈 Mi Progreso</h1>
        <p class="text-primary-100 mt-1">Sigue tu evolución hacia tus metas</p>
      </div>
      
      <div *ngIf="isLoading" class="bg-white rounded-xl shadow-sm p-12 text-center">
        <div class="spinner mx-auto"></div>
        <p class="text-gray-500 mt-2">Cargando tu progreso...</p>
      </div>
      
      <div *ngIf="!isLoading" class="space-y-6">
        <!-- Stats Cards -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div class="bg-white rounded-xl shadow-sm p-4 text-center">
            <p class="text-2xl font-bold text-primary-600">{{ stats.compliance || 0 }}%</p>
            <p class="text-xs text-gray-500">Cumplimiento</p>
            <div class="w-full bg-gray-200 rounded-full h-1.5 mt-2">
              <div class="bg-primary-500 rounded-full h-1.5" [style.width.%]="stats.compliance || 0"></div>
            </div>
          </div>
          <div class="bg-white rounded-xl shadow-sm p-4 text-center">
            <p class="text-2xl font-bold text-blue-600">{{ stats.daysTracked || 0 }}</p>
            <p class="text-xs text-gray-500">Días seguidos</p>
          </div>
          <div class="bg-white rounded-xl shadow-sm p-4 text-center">
            <p class="text-2xl font-bold text-green-600">{{ stats.goalsAchieved || 0 }}</p>
            <p class="text-xs text-gray-500">Metas alcanzadas</p>
          </div>
          <div class="bg-white rounded-xl shadow-sm p-4 text-center">
            <p class="text-2xl font-bold" [class.text-green-600]="stats.totalWeightLost >= 0" [class.text-red-600]="stats.totalWeightLost < 0">
              {{ stats.totalWeightLost > 0 ? '+' : '' }}{{ stats.totalWeightLost || 0 }} kg
            </p>
            <p class="text-xs text-gray-500">Cambio de peso</p>
          </div>
        </div>
        
        <!-- Weight Chart -->
        <div class="bg-white rounded-xl shadow-sm p-6">
          <h2 class="text-lg font-semibold text-gray-800 mb-4">⚖️ Evolución de Peso</h2>
          <canvas #weightChart></canvas>
          <div class="flex justify-between mt-2 text-xs text-gray-500">
            <span>Inicio: {{ weightHistory[0]?.date | date:'dd/MM/yyyy' }}</span>
            <span>Actual: {{ weightHistory[weightHistory.length-1]?.date | date:'dd/MM/yyyy' }}</span>
          </div>
        </div>
        
        <!-- Weekly Compliance Chart -->
        <div class="bg-white rounded-xl shadow-sm p-6">
          <h2 class="text-lg font-semibold text-gray-800 mb-4">📊 Cumplimiento Semanal</h2>
          <canvas #complianceChart></canvas>
        </div>
        
        <!-- Achievements -->
        <div class="bg-white rounded-xl shadow-sm p-6">
          <h2 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <span class="text-2xl mr-2">🏆</span> Logros Alcanzados
          </h2>
          <div *ngIf="achievements.length === 0" class="text-center py-8 text-gray-400">
            <p>Todavía no has alcanzado logros</p>
            <p class="text-sm mt-1">¡Sigue trabajando en tus metas!</p>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div *ngFor="let achievement of achievements" class="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
              <span class="text-2xl">🏅</span>
              <div>
                <p class="font-medium text-gray-800">{{ achievement.title }}</p>
                <p class="text-xs text-gray-500">{{ achievement.date | date:'dd/MM/yyyy' }}</p>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Recommendations based on progress -->
        <div class="bg-blue-50 rounded-xl p-4">
          <div class="flex items-start space-x-3">
            <span class="text-2xl">💡</span>
            <div>
              <h3 class="font-semibold text-blue-800">Recomendación</h3>
              <p class="text-sm text-blue-700">{{ recommendation }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ProgressComponent implements OnInit {
  @ViewChild('weightChart') weightChartRef!: ElementRef;
  @ViewChild('complianceChart') complianceChartRef!: ElementRef;
  
  private apiService = inject(ApiService);
  private authService = inject(AuthService);
  
  stats = { compliance: 0, daysTracked: 0, goalsAchieved: 0, totalWeightLost: 0 };
  achievements: any[] = [];
  weightHistory: any[] = [];
  weeklyCompliance: any[] = [];
  recommendation = '';
  isLoading = true;
  
  private weightChart: Chart | null = null;
  private complianceChart: Chart | null = null;
  
  ngOnInit(): void {
    this.loadProgressData();
  }
  
  loadProgressData(): void {
    const patientId = this.authService.getUserId();
    if (!patientId) return;
    
    this.apiService.get(`/tracking/patient/${patientId}/progress-stats`).subscribe({
      next: (res) => {
        if (res.success) {
          // this.stats = res.data?.stats || this.stats;
          // this.achievements = res.data?.achievements || [];
          // this.weightHistory = res.data?.weightHistory || [];
          // this.weeklyCompliance = res.data?.weeklyCompliance || [];
          this.recommendation = this.generateRecommendation();
          setTimeout(() => this.initCharts(), 100);
        }
        this.isLoading = false;
      },
      error: () => this.isLoading = false
    });
  }
  
  initCharts(): void {
    this.initWeightChart();
    this.initComplianceChart();
  }
  
  initWeightChart(): void {
    if (!this.weightChartRef?.nativeElement || this.weightHistory.length === 0) return;
    
    if (this.weightChart) this.weightChart.destroy();
    
    this.weightChart = new Chart(this.weightChartRef.nativeElement, {
      type: 'line',
      data: {
        labels: this.weightHistory.map(w => new Date(w.date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })),
        datasets: [{
          label: 'Peso (kg)',
          data: this.weightHistory.map(w => w.weight),
          borderColor: '#4caf50',
          backgroundColor: 'rgba(76, 175, 80, 0.1)',
          tension: 0.3,
          fill: true,
          pointBackgroundColor: '#4caf50',
          pointRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: { tooltip: { callbacks: { label: (ctx) => `${ctx.raw} kg` } } }
      }
    });
  }
  
  initComplianceChart(): void {
    if (!this.complianceChartRef?.nativeElement || this.weeklyCompliance.length === 0) return;
    
    if (this.complianceChart) this.complianceChart.destroy();
    
    this.complianceChart = new Chart(this.complianceChartRef.nativeElement, {
      type: 'bar',
      data: {
        labels: this.weeklyCompliance.map(w => `Semana ${w.week}`),
        datasets: [{
          label: 'Cumplimiento (%)',
          data: this.weeklyCompliance.map(w => w.compliance),
          backgroundColor: '#4caf50',
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        scales: { y: { min: 0, max: 100 } },
        plugins: { tooltip: { callbacks: { label: (ctx) => `${ctx.raw}%` } } }
      }
    });
  }
  
  generateRecommendation(): string {
    if (this.stats.compliance < 50) {
      return 'Tu cumplimiento es bajo. Intenta registrar todas tus comidas y mantenerte constante. ¡Pequeños cambios grandes resultados!';
    } else if (this.stats.compliance < 80) {
      return 'Vas por buen camino! Sigue así y verás mejoras en tu salud. Aumenta la frecuencia de tus registros.';
    } else if (this.stats.totalWeightLost < 0 && this.stats.totalWeightLost > -2) {
      return 'Excelente progreso! Has comenzado a ver cambios. Mantén el ritmo y pronto alcanzarás tu meta.';
    } else if (this.stats.totalWeightLost <= -2) {
      return '¡Increíble progreso! Sigue con esta disciplina. Eres un ejemplo de constancia.';
    }
    return 'Sigue trabajando en tus metas diarias. La constancia es la clave del éxito.';
  }
}