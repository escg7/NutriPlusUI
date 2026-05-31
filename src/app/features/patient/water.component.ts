// src/app/features/patient/water.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import Chart from 'chart.js/auto';

@Component({
  selector: 'app-water',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-white rounded-xl shadow-sm p-6">
      <h2 class="text-xl font-bold text-gray-800 mb-4">💧 Registro de Agua</h2>
      
      <div class="text-center mb-6">
        <div class="relative inline-block">
          <svg width="200" height="200" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="90" fill="#e0f2fe" stroke="#0284c7" stroke-width="10"/>
            <circle cx="100" cy="100" r="90" fill="none" stroke="#38bdf8" stroke-width="10"
                    stroke-dasharray="565.48" [attr.stroke-dashoffset]="565.48 * (1 - waterPercentage / 100)"
                    transform="rotate(-90 100 100)"/>
            <text x="100" y="110" text-anchor="middle" font-size="36" font-weight="bold" fill="#0284c7">{{ todayWater | number:'1.1-1' }}L</text>
            <text x="100" y="135" text-anchor="middle" font-size="14" fill="#0284c7">/ {{ waterGoal }}L</text>
          </svg>
        </div>
        <p class="text-sm text-gray-500 mt-2">{{ waterPercentage }}% del objetivo diario</p>
      </div>
      
      <div class="flex justify-center gap-3 mb-6">
        <button *ngFor="let amount of [0.25, 0.5, 0.75, 1]" (click)="addWater(amount)" 
                class="bg-blue-100 text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-200 transition">
          +{{ amount }}L
        </button>
        <button (click)="customWater()" class="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition">
          Personalizar
        </button>
      </div>
      
      <h3 class="font-semibold text-gray-700 mb-2">Historial (últimos 7 días)</h3>
      <canvas #waterChart></canvas>
    </div>
  `
})
export class WaterComponent implements OnInit {
  private apiService = inject(ApiService);
  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);
  
  todayWater = 0;
  waterGoal = 2.5;
  waterHistory: any[] = [];
  private chart: Chart | null = null;
  
  get waterPercentage(): number {
    return Math.min(100, (this.todayWater / this.waterGoal) * 100);
  }
  
  ngOnInit(): void {
    this.loadData();
  }
  
  loadData(): void {
    const patientId = this.authService.getUserId();
    
    this.apiService.get(`/tracking/patient/${patientId}/today`).subscribe({
      next: (res) => {
        if (res.success) {
        //   this.todayWater = res.data?.water?.amount || 0;--revisar estas dos lineas
        //   this.waterGoal = res.data?.waterGoal || 2.5;
        }
      }
    });
    
    this.apiService.get(`/tracking/patient/${patientId}/water-history`).subscribe({
      next: (res) => {
        if (res.success) {
        //   this.waterHistory = res.data || [];--revisar esta linea
          this.initChart();
        }
      }
    });
  }
  
  addWater(liters: number): void {
    const patientId = this.authService.getUserId();
    this.apiService.post(`/tracking/patient/${patientId}/water`, { liters }).subscribe({
      next: () => {
        this.todayWater += liters;
        this.notificationService.showSuccess(`+${liters}L de agua registrados`);
        this.loadData();
      }
    });
  }
  
  customWater(): void {
    const liters = prompt('Cantidad de agua (L):');
    if (liters && !isNaN(parseFloat(liters))) {
      this.addWater(parseFloat(liters));
    }
  }
  
  initChart(): void {
    const canvas = document.getElementById('waterChart') as HTMLCanvasElement;
    if (!canvas) return;
    
    if (this.chart) this.chart.destroy();
    
    this.chart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: this.waterHistory.map(h => new Date(h.date).toLocaleDateString('es-ES', { weekday: 'short' })),
        datasets: [{
          label: 'Agua (L)',
          data: this.waterHistory.map(h => h.amount),
          backgroundColor: '#38bdf8',
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        scales: { y: { max: this.waterGoal + 1, title: { display: true, text: 'Litros' } } }
      }
    });
  }
}