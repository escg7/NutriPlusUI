// src/app/features/goals/goal-settings.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-goal-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="bg-white rounded-xl shadow-sm p-6">
      <h2 class="text-xl font-bold text-gray-800 mb-4">🎯 Mis Metas Personalizadas</h2>
      
      <div *ngIf="isLoading" class="text-center py-8">
        <div class="spinner mx-auto"></div>
        <p class="text-gray-500 mt-2">Cargando tus metas...</p>
      </div>
      
      <form *ngIf="!isLoading" [formGroup]="goalsForm" (ngSubmit)="saveGoals()" class="space-y-6">
        <!-- Metas de Peso -->
        <div class="border rounded-lg p-4">
          <h3 class="font-semibold text-gray-800 mb-3 flex items-center">
            <span class="text-2xl mr-2">⚖️</span> Metas de Peso
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="input-label">Peso Actual (kg)</label>
              <input type="number" step="0.1" formControlName="currentWeight" class="input-field">
            </div>
            <div>
              <label class="input-label">Peso Objetivo (kg)</label>
              <input type="number" step="0.1" formControlName="targetWeight" class="input-field">
            </div>
            <div>
              <label class="input-label">Cambio Semanal (kg)</label>
              <input type="number" step="0.1" formControlName="weeklyChange" class="input-field">
              <p class="text-xs text-gray-500 mt-1">Saludable: 0.5-1 kg por semana</p>
            </div>
          </div>
        </div>
        
        <!-- Metas de Macronutrientes -->
        <div class="border rounded-lg p-4">
          <h3 class="font-semibold text-gray-800 mb-3 flex items-center">
            <span class="text-2xl mr-2">🥗</span> Metas de Macronutrientes
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label class="input-label">Calorías Diarias</label>
              <input type="number" formControlName="caloriesTarget" class="input-field">
              <p class="text-xs text-gray-500">kcal/día</p>
            </div>
            <div>
              <label class="input-label">Proteínas</label>
              <input type="number" formControlName="proteinTarget" class="input-field">
              <p class="text-xs text-gray-500">gramos/día</p>
            </div>
            <div>
              <label class="input-label">Carbohidratos</label>
              <input type="number" formControlName="carbsTarget" class="input-field">
              <p class="text-xs text-gray-500">gramos/día</p>
            </div>
            <div>
              <label class="input-label">Grasas</label>
              <input type="number" formControlName="fatsTarget" class="input-field">
              <p class="text-xs text-gray-500">gramos/día</p>
            </div>
          </div>
        </div>
        
        <!-- Metas de Actividad -->
        <div class="border rounded-lg p-4">
          <h3 class="font-semibold text-gray-800 mb-3 flex items-center">
            <span class="text-2xl mr-2">🏃</span> Metas de Actividad Física
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label class="input-label">Pasos Diarios</label>
              <input type="number" formControlName="stepsGoal" class="input-field">
              <p class="text-xs text-gray-500">pasos/día</p>
            </div>
            <div>
              <label class="input-label">Minutos Activos</label>
              <input type="number" formControlName="activeMinutesGoal" class="input-field">
              <p class="text-xs text-gray-500">minutos/día</p>
            </div>
            <div>
              <label class="input-label">Entrenamientos por Semana</label>
              <input type="number" formControlName="workoutsPerWeek" class="input-field">
              <p class="text-xs text-gray-500">veces/semana</p>
            </div>
          </div>
        </div>
        
        <!-- Metas de Hidratación y Sueño -->
        <div class="border rounded-lg p-4">
          <h3 class="font-semibold text-gray-800 mb-3 flex items-center">
            <span class="text-2xl mr-2">💧😴</span> Hidratación y Sueño
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="input-label">Agua Diaria</label>
              <input type="number" step="0.1" formControlName="waterGoal" class="input-field">
              <p class="text-xs text-gray-500">litros/día</p>
            </div>
            <div>
              <label class="input-label">Horas de Sueño</label>
              <input type="number" step="0.5" formControlName="sleepHours" class="input-field">
              <p class="text-xs text-gray-500">horas/noche</p>
            </div>
          </div>
        </div>
        
        <!-- Hábitos Personalizados -->
        <div class="border rounded-lg p-4">
          <div class="flex justify-between items-center mb-3">
            <h3 class="font-semibold text-gray-800 flex items-center">
              <span class="text-2xl mr-2">✅</span> Hábitos Personalizados
            </h3>
            <button type="button" (click)="addHabit()" class="text-primary-600 text-sm hover:underline">
              + Agregar Hábito
            </button>
          </div>
          
          <div formArrayName="habits">
            <div *ngFor="let habit of habits.controls; let i = index" [formGroupName]="i" class="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3 p-3 bg-gray-50 rounded-lg">
              <div>
                <input type="text" formControlName="name" placeholder="Nombre" class="input-field text-sm">
              </div>
              <div>
                <input type="number" formControlName="target" placeholder="Meta" class="input-field text-sm">
              </div>
              <div>
                <select formControlName="unit" class="input-field text-sm">
                  <option value="times">Veces</option>
                  <option value="minutes">Minutos</option>
                  <option value="hours">Horas</option>
                </select>
              </div>
              <div>
                <select formControlName="period" class="input-field text-sm">
                  <option value="daily">Diario</option>
                  <option value="weekly">Semanal</option>
                </select>
              </div>
              <div class="md:col-span-4 flex justify-end">
                <button type="button" (click)="removeHabit(i)" class="text-red-500 text-sm">Eliminar</button>
              </div>
            </div>
          </div>
          
          <div *ngIf="habits.length === 0" class="text-center py-4 text-gray-400 text-sm">
            No hay hábitos personalizados. Haz clic en "Agregar Hábito" para comenzar.
          </div>
        </div>
        
        <!-- Fecha Fin del Plan -->
        <div class="border rounded-lg p-4">
          <h3 class="font-semibold text-gray-800 mb-3">📅 Período del Plan</h3>
          <div>
            <label class="input-label">Fecha de Finalización</label>
            <input type="date" formControlName="endDate" class="input-field">
          </div>
        </div>
        
        <!-- Progreso Actual (si existe) -->
        <div *ngIf="progressReport" class="border rounded-lg p-4 bg-primary-50">
          <h3 class="font-semibold text-primary-800 mb-3">📈 Progreso Actual</h3>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div class="text-center">
              <p class="text-2xl font-bold text-primary-600">{{ progressReport.weeksCompleted || 0 }}</p>
              <p class="text-xs text-gray-600">Semanas Completadas</p>
            </div>
            <div class="text-center">
              <p class="text-2xl font-bold text-primary-600">{{ progressReport.avgCompliance || 0 }}%</p>
              <p class="text-xs text-gray-600">Cumplimiento Promedio</p>
            </div>
            <div class="text-center">
              <p class="text-2xl font-bold" [class.text-green-600]="progressReport.weightChange < 0" [class.text-red-600]="progressReport.weightChange > 0">
                {{ progressReport.weightChange > 0 ? '+' : '' }}{{ progressReport.weightChange || 0 }} kg
              </p>
              <p class="text-xs text-gray-600">Cambio de Peso</p>
            </div>
            <div class="text-center">
              <p class="text-2xl font-bold text-primary-600">{{ progressReport.achievementsCount || 0 }}</p>
              <p class="text-xs text-gray-600">Logros Alcanzados</p>
            </div>
          </div>
        </div>
        
        <!-- Botones -->
        <div class="flex justify-end space-x-3 pt-4">
          <button type="submit" class="btn-primary" [disabled]="goalsForm.invalid || isSaving">
            {{ isSaving ? 'Guardando...' : 'Guardar Metas' }}
          </button>
        </div>
      </form>
    </div>
  `
})
export class GoalSettingsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private apiService = inject(ApiService);
  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);
  
  goalsForm: FormGroup;
  isLoading = true;
  isSaving = false;
  progressReport: any = null;
  
  constructor() {
    this.goalsForm = this.fb.group({
      currentWeight: [''],
      targetWeight: [''],
      weeklyChange: [0.5],
      caloriesTarget: [2000],
      proteinTarget: [150],
      carbsTarget: [200],
      fatsTarget: [65],
      stepsGoal: [8000],
      activeMinutesGoal: [30],
      workoutsPerWeek: [3],
      waterGoal: [2.5],
      sleepHours: [7],
      habits: this.fb.array([]),
      endDate: [this.getDefaultEndDate()]
    });
  }
  
  get habits(): FormArray {
    return this.goalsForm.get('habits') as FormArray;
  }
  
  addHabit(): void {
    this.habits.push(this.fb.group({
      name: ['', Validators.required],
      target: [1, Validators.required],
      unit: ['times'],
      period: ['daily']
    }));
  }
  
  removeHabit(index: number): void {
    this.habits.removeAt(index);
  }
  
  getDefaultEndDate(): string {
    const date = new Date();
    date.setMonth(date.getMonth() + 3);
    return date.toISOString().split('T')[0];
  }
  
  ngOnInit(): void {
    this.loadGoals();
    this.loadProgress();
  }
  
  loadGoals(): void {
    const patientId = this.authService.getUserId();
    if (!patientId) return;
    
    this.apiService.getActiveGoals(patientId).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          const data = res.data;
          this.goalsForm.patchValue({
            currentWeight: data.weightGoal?.currentWeight || '',
            targetWeight: data.weightGoal?.targetWeight || '',
            weeklyChange: data.weightGoal?.weeklyChange || 0.5,
            caloriesTarget: data.macroGoals?.calories?.target || 2000,
            proteinTarget: data.macroGoals?.protein?.target || 150,
            carbsTarget: data.macroGoals?.carbs?.target || 200,
            fatsTarget: data.macroGoals?.fats?.target || 65,
            stepsGoal: data.activityGoals?.steps || 8000,
            activeMinutesGoal: data.activityGoals?.activeMinutes || 30,
            workoutsPerWeek: data.activityGoals?.workoutsPerWeek || 3,
            waterGoal: data.waterGoal || 2.5,
            sleepHours: data.sleepGoal?.hours || 7,
            endDate: data.endDate ? new Date(data.endDate).toISOString().split('T')[0] : this.getDefaultEndDate()
          });
          
          // Cargar hábitos
          if (data.habits && data.habits.length) {
            data.habits.forEach((habit: any) => {
              this.habits.push(this.fb.group({
                name: [habit.name, Validators.required],
                target: [habit.target, Validators.required],
                unit: [habit.unit],
                period: [habit.period]
              }));
            });
          }
        }
        this.isLoading = false;
      },
      error: () => this.isLoading = false
    });
  }
  
  loadProgress(): void {
    const patientId = this.authService.getUserId();
    if (!patientId) return;
    
    this.apiService.get(`/goals/patient/${patientId}/progress`).subscribe({
      next: (res) => {
        if (res.success) {
          this.progressReport = res.data;
        }
      }
    });
  }
  
  saveGoals(): void {
    if (this.goalsForm.invalid) return;
    
    this.isSaving = true;
    const patientId = this.authService.getUserId();
    const formValue = this.goalsForm.value;
    
    const goalsData = {
      weightGoal: {
        currentWeight: formValue.currentWeight,
        targetWeight: formValue.targetWeight,
        weeklyChange: formValue.weeklyChange
      },
      macroGoals: {
        calories: { target: formValue.caloriesTarget },
        protein: { target: formValue.proteinTarget },
        carbs: { target: formValue.carbsTarget },
        fats: { target: formValue.fatsTarget }
      },
      activityGoals: {
        steps: formValue.stepsGoal,
        activeMinutes: formValue.activeMinutesGoal,
        workoutsPerWeek: formValue.workoutsPerWeek
      },
      waterGoal: formValue.waterGoal,
      sleepGoal: {
        hours: formValue.sleepHours,
        qualityTarget: 4
      },
      habits: formValue.habits,
      endDate: new Date(formValue.endDate)
    };
    
    this.apiService.setGoals(patientId!, goalsData).subscribe({
      next: () => {
        this.notificationService.showSuccess('Metas guardadas exitosamente');
        this.isSaving = false;
      },
      error: () => {
        this.isSaving = false;
        this.notificationService.showError('Error al guardar metas');
      }
    });
  }
}