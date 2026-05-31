// src/app/features/doctor/clinical-records.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-clinical-records',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="bg-white rounded-xl shadow-sm p-6">
      <h2 class="text-xl font-bold text-gray-800 mb-4">📋 Expedientes Clínicos</h2>
      
      <div *ngIf="isLoading" class="text-center py-8">
        <div class="spinner mx-auto"></div>
        <p class="text-gray-500 mt-2">Cargando expedientes...</p>
      </div>
      
      <div class="mb-4 flex justify-between">
        <select [(ngModel)]="selectedPatientId" (change)="loadRecords()" class="input-field w-64">
          <option value="">Seleccionar paciente</option>
          <option *ngFor="let patient of patients" [value]="patient.id">{{ patient.fullName }}</option>
        </select>
        <a [routerLink]="['/doctor/patients', selectedPatientId, 'clinical-record']" 
           class="btn-primary" [class.opacity-50]="!selectedPatientId" [class.cursor-not-allowed]="!selectedPatientId">
          Nuevo Expediente
        </a>
      </div>
      
      <div *ngIf="records.length === 0 && selectedPatientId" class="text-center py-8 text-gray-400">
        <p>No hay expedientes para este paciente</p>
      </div>
      
      <div class="space-y-3">
        <div *ngFor="let record of records" class="border rounded-lg p-4 hover:bg-gray-50">
          <div class="flex justify-between items-start">
            <div>
              <p class="font-medium">Fecha: {{ record.recordDate | date:'dd/MM/yyyy' }}</p>
              <p class="text-sm text-gray-500">Peso: {{ record.anthropometry?.weight }} kg | Altura: {{ record.anthropometry?.height }} cm</p>
              <p *ngIf="record.calculated?.bmi" class="text-sm">IMC: {{ record.calculated.bmi | number:'1.1-1' }}</p>
            </div>
            <div class="flex space-x-2">
              <a [routerLink]="['/doctor/clinical-records', record.id]" class="text-primary-600 hover:underline">Ver</a>
              <button (click)="analyzeRecord(record.id)" class="text-blue-600 hover:underline">Analizar</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ClinicalRecordsComponent implements OnInit {
  private apiService = inject(ApiService);
  private route = inject(ActivatedRoute);
  
  patients: any[] = [];
  records: any[] = [];
  selectedPatientId = '';
  isLoading = true;
  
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
  
  loadRecords(): void {
    if (!this.selectedPatientId) return;
    this.isLoading = true;
    
    this.apiService.getPatientRecords(this.selectedPatientId).subscribe({
      next: (res) => {
        if (res.success) this.records = res.data || [];
        this.isLoading = false;
      }
    });
  }
  
  analyzeRecord(recordId: string): void {
    this.apiService.analyzeClinicalRecord(recordId).subscribe({
      next: (res) => {
        alert('Análisis completado. Revisa los resultados.');
      }
    });
  }
}