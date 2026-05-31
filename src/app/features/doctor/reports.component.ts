// src/app/features/doctor/reports.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-white rounded-xl shadow-sm p-6">
      <h2 class="text-xl font-bold text-gray-800 mb-4">📄 Generar Reportes</h2>
      
      <div class="space-y-4">
        <div>
          <label class="input-label">Paciente</label>
          <select [(ngModel)]="selectedPatientId" class="input-field">
            <option value="">Seleccionar paciente</option>
            <option *ngFor="let patient of patients" [value]="patient.id">{{ patient.fullName }}</option>
          </select>
        </div>
        
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="input-label">Fecha Inicio</label>
            <input type="date" [(ngModel)]="startDate" class="input-field">
          </div>
          <div>
            <label class="input-label">Fecha Fin</label>
            <input type="date" [(ngModel)]="endDate" class="input-field">
          </div>
        </div>
        
        <div>
          <label class="input-label">Tipo de Reporte</label>
          <select [(ngModel)]="reportType" class="input-field">
            <option value="full">Reporte Completo</option>
            <option value="nutritional">Análisis Nutricional</option>
            <option value="progress">Progreso</option>
            <option value="weekly">Resumen Semanal</option>
          </select>
        </div>
        
        <div class="flex space-x-3">
          <button (click)="generateReport()" class="btn-primary" [disabled]="!selectedPatientId || isGenerating">
            {{ isGenerating ? 'Generando...' : 'Generar PDF' }}
          </button>
          <button (click)="scheduleReport()" class="btn-secondary" [disabled]="!selectedPatientId">
            Programar Envío
          </button>
        </div>
      </div>
    </div>
  `
})
export class ReportsComponent {
  private apiService = inject(ApiService);
  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);
  
  patients: any[] = [];
  selectedPatientId = '';
  startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  endDate = new Date().toISOString().split('T')[0];
  reportType = 'full';
  isGenerating = false;
  
  constructor() {
    this.loadPatients();
  }
  
  loadPatients(): void {
    this.apiService.getMyPatients().subscribe({
      next: (res) => { if (res.success) this.patients = res.data || []; }
    });
  }
  
  generateReport(): void {
    this.isGenerating = true;
    this.apiService.downloadFile(`/reports/patient/${this.selectedPatientId}/full-pdf`, {
      startDate: this.startDate,
      endDate: this.endDate,
      type: this.reportType
    }).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `reporte_${this.selectedPatientId}_${Date.now()}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
        this.isGenerating = false;
        this.notificationService.showSuccess('Reporte generado');
      },
      error: () => this.isGenerating = false
    });
  }
  
  scheduleReport(): void {
    this.notificationService.showInfo('Funcionalidad en desarrollo');
  }
}