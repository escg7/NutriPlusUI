// src/app/features/patient/weight.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import Chart from 'chart.js/auto';

@Component({
  selector: 'app-weight',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-white rounded-xl shadow-sm p-6">
      <h2 class="text-xl font-bold text-gray-800 mb-4">⚖️ Registro de Peso</h2>
      
      <div class="mb-6">
        <div class="flex gap-3">
          <input type="number" [(ngModel)]="newWeight" placeholder="Peso (kg)" class="input-field" step="0.1">
          <button (click)="logWeight()" class="btn-primary">Registrar</button>
        </div>
      </div>
      
      <div class="grid grid-cols-2 gap-4 mb-6">
        <div class="bg-primary-50 p-3 rounded-lg text-center">
          <p class="text-sm text-gray-600">Peso actual</p>
          <p class="text-2xl font-bold text-primary-600">{{ currentWeight }} kg</p>
        </div>
        <div class="bg-blue-50 p-3 rounded-lg text-center">
          <p class="text-sm text-gray-600">Peso inicial</p>
          <p class="text-2xl font-bold text-blue-600">{{ initialWeight }} kg</p>
        </div>
      </div>
      
      <div *ngIf="weightChange !== 0" class="text-center mb-4">
        <span [class.text-green-600]="weightChange < 0" [class.text-red-600]="weightChange > 0" class="text-lg font-semibold">
          {{ weightChange > 0 ? '+' : '' }}{{ weightChange }} kg
        </span>
        <span class="text-gray-500"> en total</span>
      </div>
      
      <h3 class="font-semibold text-gray-700 mb-2">Evolución de Peso</h3>
      <canvas #weightChart></canvas>
    </div>
  `
})
export class WeightComponent implements OnInit {
  private apiService = inject(ApiService);
  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);
  
  newWeight = 0;
  currentWeight = 0;
  initialWeight = 0;
  weightHistory: any[] = [];
  private chart: Chart | null = null;
  
  get weightChange(): number {
    return this.currentWeight - this.initialWeight;
  }
  
  ngOnInit(): void {
    this.loadData();
  }
  
  loadData(): void {
    const patientId = this.authService.getUserId();
    
    this.apiService.get(`/tracking/patient/${patientId}/weight-history`).subscribe({
      next: (res) => {
        if (res.success) {
        //   this.weightHistory = res.data || [];--revisar esta linea
          if (this.weightHistory.length > 0) {
            this.currentWeight = this.weightHistory[this.weightHistory.length - 1].weight;
            this.initialWeight = this.weightHistory[0].weight;
          }
          this.initChart();
        }
      }
    });
  }
  
  logWeight(): void {
    if (!this.newWeight || this.newWeight <= 0) return;
    
    const patientId = this.authService.getUserId();
    this.apiService.post(`/tracking/patient/${patientId}/weight`, { weight: this.newWeight }).subscribe({
      next: () => {
        this.notificationService.showSuccess(`Peso registrado: ${this.newWeight} kg`);
        this.loadData();
        this.newWeight = 0;
      }
    });
  }
  
  initChart(): void {
    const canvas = document.getElementById('weightChart') as HTMLCanvasElement;
    if (!canvas) return;
    
    if (this.chart) this.chart.destroy();
    
    this.chart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: this.weightHistory.map(h => new Date(h.date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })),
        datasets: [{
          label: 'Peso (kg)',
          data: this.weightHistory.map(h => h.weight),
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
}