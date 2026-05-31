// src/app/features/doctor/patient-detail.component.ts
import { Component, OnInit, inject, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { NotificationService } from '../../core/services/notification.service';
import { Chart, registerables } from 'chart.js';
import { Router } from '@angular/router';

Chart.register(...registerables);

// Interfaces
interface AnthropometricRecord {
  id: string;
  recordDate: string;
  weight: number;
  height: number;
  waistCircumference?: number;
  hipCircumference?: number;
  neckCircumference?: number;
  bodyFat?: number;
  muscle?: number;
  bmi?: number;
  notes?: string;
}

interface ClinicalRecord {
  id: string;
  recordDate: string;
  anthropometry: {
    weight: number;
    height: number;
  };
  calculated?: {
    bmi: number;
    bmiCategory: string;
  };
  diagnosis?: string;
  notes?: string;
}

interface Prescription {
  id: string;
  macroTargets: {
    totalCalories: number;
    proteinGrams: number;
    carbsGrams: number;
    fatsGrams: number;
    fiberGrams: number;
  };
}

interface TrackingData {
  totals: {
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
    water: number;
  };
  meals: {
    breakfast: any[];
    morningSnack: any[];
    lunch: any[];
    afternoonSnack: any[];
    dinner: any[];
  };
  comparison: { compliancePercentage: number };
}

// Datos de prueba por paciente
const PATIENTS_DATA: Record<string, any> = {
  'P-001': {
    name: 'María González López',
    email: 'maria.gonzalez@email.com',
    age: 32,
    sex: 'female',
    phone: '+34 612 345 678',
    anthropometricHistory: [
      { id: 'a1', recordDate: '2026-01-15', weight: 72.5, height: 165, waistCircumference: 78, hipCircumference: 95, neckCircumference: 32, bodyFat: 28, muscle: 52, bmi: 26.6 },
      { id: 'a2', recordDate: '2026-02-15', weight: 71.2, height: 165, waistCircumference: 76, hipCircumference: 94, neckCircumference: 31.5, bodyFat: 27, muscle: 52.5, bmi: 26.1 },
      { id: 'a3', recordDate: '2026-03-15', weight: 69.8, height: 165, waistCircumference: 74, hipCircumference: 93, neckCircumference: 31, bodyFat: 25.5, muscle: 53, bmi: 25.6 },
      { id: 'a4', recordDate: '2026-04-15', weight: 68.5, height: 165, waistCircumference: 72, hipCircumference: 92, neckCircumference: 30.5, bodyFat: 24, muscle: 53.5, bmi: 25.1 },
      { id: 'a5', recordDate: '2026-05-15', weight: 67.2, height: 165, waistCircumference: 70, hipCircumference: 91, neckCircumference: 30, bodyFat: 22.5, muscle: 54, bmi: 24.7 }
    ],
    clinicalRecords: [
      { id: 'c1', recordDate: '2026-01-15', anthropometry: { weight: 72.5, height: 165 }, calculated: { bmi: 26.6, bmiCategory: 'Sobrepeso' }, diagnosis: 'Sobrepeso, sedentarismo', notes: 'Paciente motivada para cambio de hábitos' },
      { id: 'c2', recordDate: '2026-03-15', anthropometry: { weight: 69.8, height: 165 }, calculated: { bmi: 25.6, bmiCategory: 'Sobrepeso' }, diagnosis: 'Mejoría en peso', notes: 'Cumpliendo con plan nutricional' }
    ],
    activePrescription: {
      id: 'p1',
      macroTargets: { totalCalories: 1800, proteinGrams: 120, carbsGrams: 180, fatsGrams: 55, fiberGrams: 25 }
    },
    recommendations: [
      'Aumentar consumo de frutas y verduras a 5 porciones diarias',
      'Realizar actividad física 30 min diarios',
      'Beber al menos 2.5 litros de agua al día',
      'Hacer 5 comidas al día sin saltarse ninguna'
    ],
    latestAnalysis: { bmi: 24.7, bodyFat: 22.5, bmr: 1420, tee: 1950 },
    goals: {
      weightGoal: { currentWeight: 67.2, targetWeight: 62, startWeight: 72.5, weeklyChange: 0.5 },
      macroGoals: { calories: { target: 1700 }, protein: { target: 130 }, carbs: { target: 170 }, fats: { target: 55 } },
      activityGoals: { steps: 8000, activeMinutes: 30, workoutsPerWeek: 3 },
      waterGoal: 2.5,
      sleepGoal: { hours: 7, qualityTarget: 4 },
      habits: [
        { name: 'Meditar', target: 10, unit: 'minutos', period: 'daily', current: 5, streak: 3 },
        { name: 'Caminar', target: 30, unit: 'minutos', period: 'daily', current: 20, streak: 5 }
      ]
    }
  },
  'P-002': {
    name: 'Carlos Rodríguez Méndez',
    email: 'carlos.rodriguez@email.com',
    age: 40,
    sex: 'male',
    phone: '+34 623 456 789',
    anthropometricHistory: [
      { id: 'a1', recordDate: '2026-01-10', weight: 85.3, height: 175, waistCircumference: 95, hipCircumference: 100, neckCircumference: 38, bodyFat: 28, muscle: 61, bmi: 27.8 },
      { id: 'a2', recordDate: '2026-02-10', weight: 84.1, height: 175, waistCircumference: 93, hipCircumference: 99, neckCircumference: 37.5, bodyFat: 27, muscle: 61.5, bmi: 27.4 },
      { id: 'a3', recordDate: '2026-03-10', weight: 82.8, height: 175, waistCircumference: 91, hipCircumference: 98, neckCircumference: 37, bodyFat: 26, muscle: 62, bmi: 27.0 },
      { id: 'a4', recordDate: '2026-04-10', weight: 81.5, height: 175, waistCircumference: 89, hipCircumference: 97, neckCircumference: 36.5, bodyFat: 25, muscle: 62.5, bmi: 26.6 },
      { id: 'a5', recordDate: '2026-05-10', weight: 80.2, height: 175, waistCircumference: 87, hipCircumference: 96, neckCircumference: 36, bodyFat: 24, muscle: 63, bmi: 26.2 }
    ],
    clinicalRecords: [
      { id: 'c1', recordDate: '2026-01-10', anthropometry: { weight: 85.3, height: 175 }, calculated: { bmi: 27.8, bmiCategory: 'Sobrepeso' }, diagnosis: 'Sobrepeso, hipertensión leve', notes: 'Requiere control de sodio' }
    ],
    activePrescription: {
      id: 'p1',
      macroTargets: { totalCalories: 1900, proteinGrams: 140, carbsGrams: 190, fatsGrams: 60, fiberGrams: 30 }
    },
    recommendations: [
      'Reducir consumo de sodio',
      'Aumentar fibra soluble (avena, legumbres)',
      'Realizar ejercicio cardiovascular 3 veces por semana'
    ],
    latestAnalysis: { bmi: 26.2, bodyFat: 24, bmr: 1650, tee: 2200 },
    goals: {
      weightGoal: { currentWeight: 80.2, targetWeight: 75, startWeight: 85.3, weeklyChange: 0.5 },
      macroGoals: { calories: { target: 1800 }, protein: { target: 150 }, carbs: { target: 180 }, fats: { target: 55 } },
      activityGoals: { steps: 10000, activeMinutes: 45, workoutsPerWeek: 4 },
      waterGoal: 3,
      sleepGoal: { hours: 7.5, qualityTarget: 4 },
      habits: []
    }
  },
  'P-003': {
    name: 'Ana Martínez Ruiz',
    email: 'ana.martinez@email.com',
    age: 27,
    sex: 'female',
    phone: '+34 634 567 890',
    anthropometricHistory: [
      { id: 'a1', recordDate: '2026-01-20', weight: 58.2, height: 162, waistCircumference: 68, hipCircumference: 88, neckCircumference: 29, bodyFat: 24, muscle: 44, bmi: 22.2 },
      { id: 'a2', recordDate: '2026-02-20', weight: 57.5, height: 162, waistCircumference: 67, hipCircumference: 87, neckCircumference: 28.5, bodyFat: 23, muscle: 44.5, bmi: 21.9 },
      { id: 'a3', recordDate: '2026-03-20', weight: 56.8, height: 162, waistCircumference: 66, hipCircumference: 86, neckCircumference: 28, bodyFat: 22, muscle: 45, bmi: 21.6 }
    ],
    clinicalRecords: [
      { id: 'c1', recordDate: '2026-01-20', anthropometry: { weight: 58.2, height: 162 }, calculated: { bmi: 22.2, bmiCategory: 'Normal' }, diagnosis: 'Peso normal, buscar tonificación', notes: 'Paciente activa' }
    ],
    activePrescription: {
      id: 'p1',
      macroTargets: { totalCalories: 2000, proteinGrams: 130, carbsGrams: 220, fatsGrams: 65, fiberGrams: 25 }
    },
    recommendations: [
      'Aumentar consumo de proteínas para tonificación',
      'Incluir ejercicios de fuerza 2 veces por semana'
    ],
    latestAnalysis: { bmi: 21.6, bodyFat: 22, bmr: 1350, tee: 1850 },
    goals: {
      weightGoal: { currentWeight: 56.8, targetWeight: 55, startWeight: 58.2, weeklyChange: 0.3 },
      macroGoals: { calories: { target: 1950 }, protein: { target: 140 }, carbs: { target: 210 }, fats: { target: 60 } },
      activityGoals: { steps: 10000, activeMinutes: 40, workoutsPerWeek: 5 },
      waterGoal: 2.5,
      sleepGoal: { hours: 8, qualityTarget: 5 },
      habits: [
        { name: 'Yoga', target: 20, unit: 'minutos', period: 'daily', current: 15, streak: 10 }
      ]
    }
  }
};

@Component({
  selector: 'app-patient-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="max-w-6xl mx-auto space-y-6">
      <!-- Header -->
      <div class="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-6 text-white">
        <div class="flex justify-between items-start">
          <div>
            <h1 class="text-2xl font-bold">{{ patientData.name }}</h1>
            <p class="text-primary-100">{{ patientData.email }}</p>
            <div class="flex gap-2">
              <button (click)="viewNutritionalAnalysis()" class="bg-white/20 px-4 py-2 rounded-lg hover:bg-white/30 transition">
                🔬 Análisis Nutricional
              </button>
              <button (click)="sendMessage()" class="bg-white/20 px-4 py-2 rounded-lg hover:bg-white/30 transition">
                💬 Mensaje
              </button>
              <button (click)="exportReport()" class="bg-white/20 px-4 py-2 rounded-lg hover:bg-white/30 transition">
                📄 Reporte
              </button>
            </div>
            <div class="flex flex-wrap gap-2 mt-2">
              <span class="bg-white/20 px-2 py-1 rounded-full text-xs">{{ patientData.age }} años</span>
              <span class="bg-white/20 px-2 py-1 rounded-full text-xs">{{ patientData.sex === 'male' ? 'Masculino' : 'Femenino' }}</span>
              <span class="bg-white/20 px-2 py-1 rounded-full text-xs">ID: {{ patientId }}</span>
            </div>
          </div>
          <div class="flex gap-2">
            <button (click)="sendMessage()" class="bg-white/20 px-4 py-2 rounded-lg hover:bg-white/30 transition">
              💬 Mensaje
            </button>
            <button (click)="exportReport()" class="bg-white/20 px-4 py-2 rounded-lg hover:bg-white/30 transition">
              📄 Reporte
            </button>
          </div>
        </div>
      </div>

      <!-- Tabs -->
      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
        <div class="border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
          <div class="flex">
            <button (click)="activeTab = 'overview'" 
                    class="px-4 py-3 text-sm font-medium transition-all whitespace-nowrap"
                    [class.text-primary-600]="activeTab === 'overview'"
                    [class.border-b-2]="activeTab === 'overview'"
                    [class.border-primary-600]="activeTab === 'overview'"
                    [class.text-gray-500]="activeTab !== 'overview'">
              📊 Resumen
            </button>
            <button (click)="activeTab = 'anthropometric'" 
                    class="px-4 py-3 text-sm font-medium transition-all whitespace-nowrap"
                    [class.text-primary-600]="activeTab === 'anthropometric'"
                    [class.border-b-2]="activeTab === 'anthropometric'"
                    [class.border-primary-600]="activeTab === 'anthropometric'"
                    [class.text-gray-500]="activeTab !== 'anthropometric'">
              📏 Medidas Corporales
            </button>
            <button (click)="activeTab = 'clinical'" 
                    class="px-4 py-3 text-sm font-medium transition-all whitespace-nowrap"
                    [class.text-primary-600]="activeTab === 'clinical'"
                    [class.border-b-2]="activeTab === 'clinical'"
                    [class.border-primary-600]="activeTab === 'clinical'"
                    [class.text-gray-500]="activeTab !== 'clinical'">
              🩺 Expedientes Clínicos
            </button>
            <button (click)="activeTab = 'nutrition'" 
                    class="px-4 py-3 text-sm font-medium transition-all whitespace-nowrap"
                    [class.text-primary-600]="activeTab === 'nutrition'"
                    [class.border-b-2]="activeTab === 'nutrition'"
                    [class.border-primary-600]="activeTab === 'nutrition'"
                    [class.text-gray-500]="activeTab !== 'nutrition'">
              🥗 Nutrición
            </button>
            <button (click)="activeTab = 'tracking'" 
                    class="px-4 py-3 text-sm font-medium transition-all whitespace-nowrap"
                    [class.text-primary-600]="activeTab === 'tracking'"
                    [class.border-b-2]="activeTab === 'tracking'"
                    [class.border-primary-600]="activeTab === 'tracking'"
                    [class.text-gray-500]="activeTab !== 'tracking'">
              📈 Seguimiento
            </button>
            <button (click)="activeTab = 'goals'" 
                    class="px-4 py-3 text-sm font-medium transition-all whitespace-nowrap"
                    [class.text-primary-600]="activeTab === 'goals'"
                    [class.border-b-2]="activeTab === 'goals'"
                    [class.border-primary-600]="activeTab === 'goals'"
                    [class.text-gray-500]="activeTab !== 'goals'">
              🎯 Metas
            </button>
          </div>
        </div>

        <!-- TAB 1: Resumen -->
        <div *ngIf="activeTab === 'overview'" class="p-6">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div class="bg-primary-50 rounded-xl p-4 text-center">
              <p class="text-2xl font-bold text-primary-600">{{ stats.totalRecords }}</p>
              <p class="text-sm text-gray-600">Expedientes</p>
            </div>
            <div class="bg-blue-50 rounded-xl p-4 text-center">
              <p class="text-2xl font-bold text-blue-600">{{ stats.avgCompliance }}%</p>
              <p class="text-sm text-gray-600">Cumplimiento</p>
            </div>
            <div class="bg-green-50 rounded-xl p-4 text-center">
              <p class="text-2xl font-bold text-green-600">{{ getLastWeight() }} kg</p>
              <p class="text-sm text-gray-600">Último peso</p>
            </div>
          </div>
          
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div class="border rounded-xl p-4">
              <h3 class="font-semibold mb-3">📊 Evolución de Peso</h3>
              <canvas #weightChart></canvas>
            </div>
            <div class="border rounded-xl p-4">
              <h3 class="font-semibold mb-3">📈 Evolución de % Grasa</h3>
              <canvas #bodyFatChart></canvas>
            </div>
          </div>
        </div>

        <!-- TAB 2: Medidas Corporales -->
        <div *ngIf="activeTab === 'anthropometric'" class="p-6">
          <div class="flex justify-between items-center mb-4">
            <h3 class="font-semibold text-lg">📏 Medidas Antropométricas</h3>
            <button (click)="newAnthropometric()" class="btn-primary text-sm">
              + Nueva Medición
            </button>
          </div>
          
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead class="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th class="px-4 py-2 text-left text-sm">Fecha</th>
                  <th class="px-4 py-2 text-left text-sm">Peso (kg)</th>
                  <th class="px-4 py-2 text-left text-sm">IMC</th>
                  <th class="px-4 py-2 text-left text-sm">% Grasa</th>
                  <th class="px-4 py-2 text-left text-sm">Cintura (cm)</th>
                  <th class="px-4 py-2 text-left text-sm">Cadera (cm)</th>
                  <th class="px-4 py-2 text-left text-sm">Acciones</th>
                </tr>
              </thead>
              <tbody class="divide-y">
                <tr *ngFor="let m of anthropometricHistory">
                  <td class="px-4 py-2 text-sm">{{ m.recordDate | date:'dd/MM/yyyy' }}</td>
                  <td class="px-4 py-2 text-sm">{{ m.weight }} kg</td>
                  <td class="px-4 py-2 text-sm">{{ m.bmi }}</td>
                  <td class="px-4 py-2 text-sm">{{ m.bodyFat }}%</td>
                  <td class="px-4 py-2 text-sm">{{ m.waistCircumference }} cm</td>
                  <td class="px-4 py-2 text-sm">{{ m.hipCircumference }} cm</td>
                  <td class="px-4 py-2 text-sm">
                    <button (click)="editAnthropometric(m)" class="text-primary-600">Editar</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- TAB 3: Expedientes Clínicos -->
        <div *ngIf="activeTab === 'clinical'" class="p-6">
          <div class="flex justify-between items-center mb-4">
            <h3 class="font-semibold text-lg">🩺 Historial Clínico</h3>
            <button (click)="newClinicalRecord()" class="btn-primary text-sm">
              + Nuevo Expediente
            </button>
          </div>
          
          <div class="space-y-4">
            <div *ngFor="let record of clinicalRecords" class="border rounded-xl p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition">
              <div class="flex justify-between items-start">
                <div>
                  <p class="font-medium">{{ record.recordDate | date:'dd/MM/yyyy' }}</p>
                  <p class="text-sm text-gray-500">Peso: {{ record.anthropometry.weight }} kg | Talla: {{ record.anthropometry.height }} cm</p>
                  <p *ngIf="record.calculated" class="text-sm">IMC: {{ record.calculated.bmi }} - {{ record.calculated.bmiCategory }}</p>
                  <p *ngIf="record.diagnosis" class="text-sm mt-1">Diagnóstico: {{ record.diagnosis }}</p>
                </div>
                <div class="flex gap-2">
                  <button (click)="analyzeRecord(record)" class="text-primary-600 text-sm">Analizar</button>
                  <button (click)="viewRecord(record)" class="text-blue-600 text-sm">Editar</button>
                  <button (click)="deleteRecord(record)" class="text-red-600 text-sm">Eliminar</button>
                </div>
              </div>
            </div>
            <div *ngIf="clinicalRecords.length === 0" class="text-center py-8 text-gray-400">
              No hay expedientes clínicos
            </div>
          </div>
        </div>

        <!-- TAB 4: Nutrición -->
        <div *ngIf="activeTab === 'nutrition'" class="p-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="border rounded-xl p-4">
              <h3 class="font-semibold mb-3">📋 Plan Nutricional Actual</h3>
              <div *ngIf="activePrescription; else noPrescription">
                <p class="text-sm">Calorías: {{ activePrescription.macroTargets.totalCalories }} kcal</p>
                <p class="text-sm">Proteínas: {{ activePrescription.macroTargets.proteinGrams }} g</p>
                <p class="text-sm">Carbohidratos: {{ activePrescription.macroTargets.carbsGrams }} g</p>
                <p class="text-sm">Grasas: {{ activePrescription.macroTargets.fatsGrams }} g</p>
                <p class="text-sm">Fibra: {{ activePrescription.macroTargets.fiberGrams }} g</p>
                <button (click)="editPrescription()" class="btn-primary text-sm mt-3">Editar Plan</button>
              </div>
              <ng-template #noPrescription>
                <p class="text-gray-400">No hay plan nutricional activo</p>
                <button (click)="createPrescription()" class="btn-primary text-sm mt-3">Crear Plan</button>
              </ng-template>
            </div>
            
            <div class="border rounded-xl p-4">
              <h3 class="font-semibold mb-3">💡 Recomendaciones</h3>
              <ul class="space-y-2">
                <li *ngFor="let rec of recommendations" class="text-sm flex items-start gap-2">
                  <span class="text-primary-500">•</span>
                  <span>{{ rec }}</span>
                </li>
                <li *ngIf="recommendations.length === 0" class="text-gray-400">No hay recomendaciones</li>
              </ul>
              <button (click)="addRecommendation()" class="btn-outline text-sm mt-3">+ Agregar Recomendación</button>
            </div>
          </div>
          
          <div class="border rounded-xl p-4 mt-6">
            <h3 class="font-semibold mb-3">🔬 Análisis Nutricional</h3>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div class="text-center p-3 bg-gray-50 rounded-lg">
                <p class="text-2xl font-bold text-primary-600">{{ latestAnalysis.bmi }}</p>
                <p class="text-xs text-gray-500">IMC Actual</p>
              </div>
              <div class="text-center p-3 bg-gray-50 rounded-lg">
                <p class="text-2xl font-bold text-primary-600">{{ latestAnalysis.bodyFat }}%</p>
                <p class="text-xs text-gray-500">% Grasa</p>
              </div>
              <div class="text-center p-3 bg-gray-50 rounded-lg">
                <p class="text-2xl font-bold text-primary-600">{{ latestAnalysis.bmr }}</p>
                <p class="text-xs text-gray-500">TMB (kcal)</p>
              </div>
              <div class="text-center p-3 bg-gray-50 rounded-lg">
                <p class="text-2xl font-bold text-primary-600">{{ latestAnalysis.tee }}</p>
                <p class="text-xs text-gray-500">GET (kcal)</p>
              </div>
            </div>
            <button (click)="runAnalysis()" class="btn-primary">Actualizar Análisis</button>
          </div>
        </div>

        <!-- TAB 5: Seguimiento -->
        <div *ngIf="activeTab === 'tracking'" class="p-6">
          <div class="flex gap-4 mb-4">
            <input type="date" [(ngModel)]="selectedDate" class="input-field w-48">
            <button (click)="loadTracking()" class="btn-primary">Ver</button>
          </div>
          
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div class="bg-primary-50 rounded-xl p-3 text-center">
              <p class="text-xl font-bold text-primary-600">{{ trackingData?.totals?.calories || 0 }}</p>
              <p class="text-xs text-gray-600">Calorías</p>
            </div>
            <div class="bg-blue-50 rounded-xl p-3 text-center">
              <p class="text-xl font-bold text-blue-600">{{ trackingData?.totals?.protein || 0 }}g</p>
              <p class="text-xs text-gray-600">Proteínas</p>
            </div>
            <div class="bg-yellow-50 rounded-xl p-3 text-center">
              <p class="text-xl font-bold text-yellow-600">{{ trackingData?.totals?.carbs || 0 }}g</p>
              <p class="text-xs text-gray-600">Carbohidratos</p>
            </div>
            <div class="bg-green-50 rounded-xl p-3 text-center">
              <p class="text-xl font-bold text-green-600">{{ trackingData?.totals?.water || 0 }}L</p>
              <p class="text-xs text-gray-600">Agua</p>
            </div>
          </div>
        </div>

        <!-- TAB 6: Metas -->
        <div *ngIf="activeTab === 'goals'" class="p-6">
          <div class="flex justify-between items-center mb-4">
            <h3 class="font-semibold text-lg">🎯 Metas del Paciente</h3>
            <button (click)="editGoals()" class="btn-primary text-sm">Editar Metas</button>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="border rounded-xl p-4">
              <h4 class="font-medium mb-2">⚖️ Peso</h4>
              <p>Actual: {{ goals.weightGoal.currentWeight }} kg</p>
              <p>Objetivo: {{ goals.weightGoal.targetWeight }} kg</p>
              <div class="mt-2 w-full bg-gray-200 rounded-full h-2">
                <div class="bg-primary-500 rounded-full h-2" [style.width.%]="getWeightProgress()"></div>
              </div>
            </div>
            
            <div class="border rounded-xl p-4">
              <h4 class="font-medium mb-2">🏃 Actividad</h4>
              <p>Pasos: {{ goals.activityGoals.steps }} / día</p>
              <p>Minutos activos: {{ goals.activityGoals.activeMinutes }} / día</p>
              <p>Entrenamientos: {{ goals.activityGoals.workoutsPerWeek }} / semana</p>
            </div>
            
            <div class="border rounded-xl p-4">
              <h4 class="font-medium mb-2">🥗 Macronutrientes</h4>
              <p>Calorías: {{ goals.macroGoals.calories.target }} kcal</p>
              <p>Proteínas: {{ goals.macroGoals.protein.target }} g</p>
              <p>Carbohidratos: {{ goals.macroGoals.carbs.target }} g</p>
              <p>Grasas: {{ goals.macroGoals.fats.target }} g</p>
            </div>
            
            <div class="border rounded-xl p-4">
              <h4 class="font-medium mb-2">💧 Hidratación</h4>
              <p>Agua: {{ goals.waterGoal }} L / día</p>
              <p>Sueño: {{ goals.sleepGoal.hours }} horas / noche</p>
            </div>
          </div>
          
          <div class="mt-4 border rounded-xl p-4">
            <h4 class="font-medium mb-2">✅ Hábitos</h4>
            <div *ngFor="let habit of goals.habits" class="flex justify-between items-center py-2 border-b last:border-0">
              <span>{{ habit.name }}</span>
              <span>{{ habit.current }} / {{ habit.target }} {{ habit.unit }}</span>
            </div>
            <div *ngIf="goals.habits.length === 0" class="text-gray-400 text-center py-4">
              No hay hábitos registrados
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class PatientDetailComponent implements OnInit, AfterViewInit {
  @ViewChild('weightChart') weightChartCanvas!: ElementRef;
  @ViewChild('bodyFatChart') bodyFatChartCanvas!: ElementRef;
  
  private route = inject(ActivatedRoute);
  private notificationService = inject(NotificationService);
  private router = inject(Router);
  
  patientId: string = '';
  patientData: any = {};
  activeTab = 'overview';
  
  stats = { totalRecords: 0, avgCompliance: 78, lastWeight: 0 };
  anthropometricHistory: AnthropometricRecord[] = [];
  clinicalRecords: ClinicalRecord[] = [];
  activePrescription: Prescription | null = null;
  recommendations: string[] = [];
  latestAnalysis: any = {};
  goals: any = {};
  
  trackingData: TrackingData | null = null;
  selectedDate: string = new Date().toISOString().split('T')[0];
  
  private weightChart: Chart | null = null;
  private bodyFatChart: Chart | null = null;
  
  ngOnInit(): void {
    this.patientId = this.route.snapshot.paramMap.get('id') || '';
    this.loadPatientData();
  }
  
  ngAfterViewInit(): void {
    setTimeout(() => {
      this.initCharts();
    }, 500);
  }
  
  loadPatientData(): void {
    const data = PATIENTS_DATA[this.patientId];
    
    if (data) {
      this.patientData = {
        name: data.name,
        email: data.email,
        age: data.age,
        sex: data.sex,
        phone: data.phone
      };
      this.anthropometricHistory = data.anthropometricHistory || [];
      this.clinicalRecords = data.clinicalRecords || [];
      this.activePrescription = data.activePrescription || null;
      this.recommendations = data.recommendations || [];
      this.latestAnalysis = data.latestAnalysis || { bmi: 0, bodyFat: 0, bmr: 0, tee: 0 };
      this.goals = data.goals || {
        weightGoal: { currentWeight: 0, targetWeight: 0, startWeight: 0, weeklyChange: 0 },
        macroGoals: { calories: { target: 0 }, protein: { target: 0 }, carbs: { target: 0 }, fats: { target: 0 } },
        activityGoals: { steps: 0, activeMinutes: 0, workoutsPerWeek: 0 },
        waterGoal: 0,
        sleepGoal: { hours: 0, qualityTarget: 0 },
        habits: []
      };
      this.stats = {
        totalRecords: this.clinicalRecords.length,
        avgCompliance: 78,
        lastWeight: this.getLastWeight()
      };
      this.initCharts();
    } else {
      this.patientData = {
        name: 'Paciente no encontrado',
        email: '',
        age: 0,
        sex: 'female',
        phone: ''
      };
    }
  }
  
  getLastWeight(): number {
    if (this.anthropometricHistory.length > 0) {
      return this.anthropometricHistory[this.anthropometricHistory.length - 1].weight;
    }
    return 0;
  }
  
  getWeightProgress(): number {
    const current = this.goals.weightGoal?.currentWeight || 0;
    const target = this.goals.weightGoal?.targetWeight || 0;
    const start = this.goals.weightGoal?.startWeight || current;
    if (start === target) return 0;
    const progress = ((start - current) / (start - target)) * 100;
    return Math.min(100, Math.max(0, progress));
  }
  
  initCharts(): void {
    this.initWeightChart();
    this.initBodyFatChart();
  }
  
  initWeightChart(): void {
    if (!this.weightChartCanvas || this.anthropometricHistory.length === 0) return;
    
    const weights = this.anthropometricHistory.map(m => m.weight);
    const dates = this.anthropometricHistory.map(m => new Date(m.recordDate).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }));
    
    if (this.weightChart) this.weightChart.destroy();
    
    this.weightChart = new Chart(this.weightChartCanvas.nativeElement, {
      type: 'line',
      data: {
        labels: dates,
        datasets: [{
          label: 'Peso (kg)',
          data: weights,
          borderColor: '#4caf50',
          backgroundColor: 'rgba(76, 175, 80, 0.1)',
          tension: 0.3,
          fill: true,
          pointBackgroundColor: '#4caf50',
          pointBorderColor: '#fff',
          pointRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: { legend: { position: 'top' } }
      }
    });
  }
  
  initBodyFatChart(): void {
    if (!this.bodyFatChartCanvas || this.anthropometricHistory.length === 0) return;
    
    const bodyFat = this.anthropometricHistory.map(m => m.bodyFat || 0);
    const dates = this.anthropometricHistory.map(m => new Date(m.recordDate).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }));
    
    if (this.bodyFatChart) this.bodyFatChart.destroy();
    
    this.bodyFatChart = new Chart(this.bodyFatChartCanvas.nativeElement, {
      type: 'line',
      data: {
        labels: dates,
        datasets: [{
          label: '% Grasa Corporal',
          data: bodyFat,
          borderColor: '#2196f3',
          backgroundColor: 'rgba(33, 150, 243, 0.1)',
          tension: 0.3,
          fill: true,
          pointBackgroundColor: '#2196f3',
          pointBorderColor: '#fff',
          pointRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: { legend: { position: 'top' } }
      }
    });
  }
  
  sendMessage(): void {
    window.location.href = `/chat/${this.patientId}`;
  }
  
  exportReport(): void {
    this.notificationService.showInfo('Exportando reporte...');
  }
  
  newAnthropometric(): void {
    this.notificationService.showInfo('Nueva medición antropométrica');
  }
  
  editAnthropometric(m: AnthropometricRecord): void {
    this.notificationService.showInfo(`Editar medición del ${new Date(m.recordDate).toLocaleDateString()}`);
  }
  
  newClinicalRecord(): void {
    // this.notificationService.showInfo('Nuevo expediente clínico');
    this.router.navigate(['/doctor/patients', this.patientId, 'clinical-records', 'new']);
  }
  
  analyzeRecord(record: ClinicalRecord): void {
    this.notificationService.showInfo(`Analizando expediente del ${new Date(record.recordDate).toLocaleDateString()}`);
  }
  
  viewRecord(record: ClinicalRecord): void {
    // this.notificationService.showInfo(`Ver expediente del ${new Date(record.recordDate).toLocaleDateString()}`);
    this.router.navigate(['/doctor/clinical-records', record.id, 'edit']);
  }
  
  deleteRecord(record: ClinicalRecord): void {
    if (confirm('¿Eliminar este expediente?')) {
      this.notificationService.showSuccess('Expediente eliminado');
    }
  }
  
  editPrescription(): void {
    this.notificationService.showInfo('Editar prescripción');
  }
  
  createPrescription(): void {
    this.notificationService.showInfo('Crear nueva prescripción');
  }
  
  addRecommendation(): void {
    const rec = prompt('Nueva recomendación:');
    if (rec && rec.trim()) {
      this.recommendations.push(rec);
      this.notificationService.showSuccess('Recomendación agregada');
    }
  }
  
  runAnalysis(): void {
    this.notificationService.showInfo('Actualizando análisis nutricional...');
    setTimeout(() => {
      this.notificationService.showSuccess('Análisis actualizado');
    }, 1500);
  }
  
  loadTracking(): void {
    this.notificationService.showInfo(`Cargando seguimiento para ${this.selectedDate}`);
  }
  
  editGoals(): void {
    this.notificationService.showInfo('Editar metas del paciente');
  }

  viewNutritionalAnalysis(): void {
  this.router.navigate(['/doctor/patients', this.patientId, 'analysis']);
}
}






// // src/app/features/doctor/patient-detail.component.ts
// import { Component, OnInit, inject } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { ActivatedRoute, RouterLink } from '@angular/router';
// import { ApiService } from '../../core/services/api.service';
// import { NotificationService } from '../../core/services/notification.service';

// @Component({
//   selector: 'app-patient-detail',
//   standalone: true,
//   imports: [CommonModule, RouterLink],
//   template: `
//     <div class="bg-white rounded-xl shadow-sm p-6">
//       <div *ngIf="isLoading" class="text-center py-8">
//         <div class="spinner mx-auto"></div>
//         <p class="text-gray-500 mt-2">Cargando datos del paciente...</p>
//       </div>
      
//       <div *ngIf="!isLoading && patient">
//         <div class="flex justify-between items-start mb-6">
//           <div>
//             <h2 class="text-xl font-bold text-gray-800">{{ patient.fullName }}</h2>
//             <p class="text-gray-500">{{ patient.email }}</p>
//           </div>
//           <div class="flex space-x-2">
//             <a [routerLink]="['/doctor/patients', patientId, 'edit']" class="btn-outline">Editar</a>
//             <button (click)="sendMessage()" class="btn-secondary">Mensaje</button>
//           </div>
//         </div>
        
//         <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
//           <div class="bg-gray-50 p-3 rounded-lg">
//             <p class="text-sm text-gray-500">Teléfono</p>
//             <p class="font-medium">{{ patient.phone || 'No registrado' }}</p>
//           </div>
//           <div class="bg-gray-50 p-3 rounded-lg">
//             <p class="text-sm text-gray-500">Fecha de Nacimiento</p>
//             <p class="font-medium">{{ patient.birthDate ? (patient.birthDate | date) : 'No registrada' }}</p>
//           </div>
//           <div class="bg-gray-50 p-3 rounded-lg">
//             <p class="text-sm text-gray-500">Sexo</p>
//             <p class="font-medium">{{ patient.sex === 'male' ? 'Masculino' : patient.sex === 'female' ? 'Femenino' : 'No registrado' }}</p>
//           </div>
//           <div class="bg-gray-50 p-3 rounded-lg">
//             <p class="text-sm text-gray-500">País</p>
//             <p class="font-medium">{{ patient.countryCode || 'No registrado' }}</p>
//           </div>
//         </div>
        
//         <div class="border-t pt-4">
//           <div class="flex space-x-3">
//             <a [routerLink]="['/doctor/patients', patientId, 'clinical-record']" class="btn-primary">Nuevo Expediente</a>
//             <a [routerLink]="['/doctor/patients', patientId, 'prescription']" class="btn-secondary">Generar Prescripción</a>
//             <button (click)="deletePatient()" class="btn-danger">Eliminar</button>
//           </div>
//         </div>
//       </div>
//     </div>
//   `
// })
// export class PatientDetailComponent implements OnInit {
//   private apiService = inject(ApiService);
//   private route = inject(ActivatedRoute);
//   private notificationService = inject(NotificationService);
  
//   patientId: string | null = null;
//   patient: any = null;
//   isLoading = true;
  
//   ngOnInit(): void {
//     this.patientId = this.route.snapshot.paramMap.get('id');
//     if (this.patientId) {
//       this.loadPatient();
//     }
//   }
  
//   loadPatient(): void {
//     this.apiService.getPatientById(this.patientId!).subscribe({
//       next: (res) => {
//         if (res.success) this.patient = res.data;
//         this.isLoading = false;
//       },
//       error: () => this.isLoading = false
//     });
//   }
  
//   sendMessage(): void {
//     window.location.href = `/chat/${this.patientId}`;
//   }
  
//   deletePatient(): void {
//     if (confirm('¿Estás seguro de eliminar este paciente?')) {
//       this.apiService.deletePatient(this.patientId!).subscribe({
//         next: () => {
//           this.notificationService.showSuccess('Paciente eliminado');
//           window.location.href = '/doctor/patients';
//         },
//         error: () => this.notificationService.showError('Error al eliminar')
//       });
//     }
//   }
// }