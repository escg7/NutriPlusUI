// src/app/features/doctor/prescription-form.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-prescription-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="max-w-4xl mx-auto">
      <div class="bg-white rounded-xl shadow-sm p-6">
        <h2 class="text-xl font-bold text-gray-800 mb-4">📝 Generar Prescripción Nutricional</h2>
        <p class="text-gray-500 mb-6">Paciente: {{ patientName }}</p>
        
        <form [formGroup]="prescriptionForm" (ngSubmit)="savePrescription()" class="space-y-6">
          <!-- Metas Diarias -->
          <div class="border rounded-lg p-4">
            <h3 class="font-semibold text-gray-700 mb-3">🎯 Metas Diarias</h3>
            <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div>
                <label class="input-label">Calorías</label>
                <input type="number" formControlName="totalCalories" class="input-field">
              </div>
              <div>
                <label class="input-label">Proteínas (g)</label>
                <input type="number" formControlName="proteinGrams" class="input-field">
              </div>
              <div>
                <label class="input-label">Carbohidratos (g)</label>
                <input type="number" formControlName="carbsGrams" class="input-field">
              </div>
              <div>
                <label class="input-label">Grasas (g)</label>
                <input type="number" formControlName="fatsGrams" class="input-field">
              </div>
              <div>
                <label class="input-label">Fibra (g)</label>
                <input type="number" formControlName="fiberGrams" class="input-field">
              </div>
            </div>
          </div>
          
          <!-- Plan de Comidas -->
          <div class="border rounded-lg p-4">
            <h3 class="font-semibold text-gray-700 mb-3">🍽️ Plan de Comidas</h3>
            
            <div *ngFor="let meal of mealTypes; let i = index" class="mb-4">
              <div class="flex justify-between items-center mb-2">
                <label class="font-medium">{{ meal.icon }} {{ meal.name }}</label>
                <button type="button" (click)="addFoodToMeal(meal.key)" class="text-primary-600 text-sm">+ Agregar alimento</button>
              </div>
              <div formArrayName="mealItems" class="space-y-2">
                <div *ngFor="let item of getMealItems(meal.key).controls; let j = index" [formGroupName]="j" class="flex gap-2 items-center bg-gray-50 p-2 rounded">
                  <input type="text" formControlName="foodName" placeholder="Alimento" class="input-field text-sm flex-1">
                  <input type="text" formControlName="portion" placeholder="Porción" class="input-field text-sm w-24">
                  <input type="number" formControlName="grams" placeholder="g" class="input-field text-sm w-20">
                  <input type="number" formControlName="calories" placeholder="kcal" class="input-field text-sm w-20">
                  <button type="button" (click)="removeFoodFromMeal(meal.key, j)" class="text-red-500">✕</button>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Restricciones y Recomendaciones -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="input-label">🚫 Restricciones</label>
              <textarea formControlName="restrictions" rows="3" class="input-field" placeholder="Ej: Evitar lácteos, Reducir sodio"></textarea>
            </div>
            <div>
              <label class="input-label">💡 Recomendaciones</label>
              <textarea formControlName="recommendations" rows="3" class="input-field" placeholder="Ej: Aumentar fibra, Consumir más agua"></textarea>
            </div>
          </div>
          
          <!-- Suplementos y Notas -->
          <div>
            <label class="input-label">💊 Suplementos recomendados</label>
            <textarea formControlName="supplements" rows="2" class="input-field" placeholder="Ej: Vitamina D 2000 UI, Omega-3"></textarea>
          </div>
          
          <div>
            <label class="input-label">📝 Notas adicionales</label>
            <textarea formControlName="notes" rows="2" class="input-field"></textarea>
          </div>
          
          <div>
            <label class="input-label">Fecha de Vencimiento</label>
            <input type="date" formControlName="validUntil" class="input-field">
          </div>
          
          <div class="flex justify-end space-x-3">
            <button type="button" (click)="cancel()" class="btn-outline">Cancelar</button>
            <button type="submit" class="btn-primary" [disabled]="prescriptionForm.invalid || isSaving">
              {{ isSaving ? 'Generando...' : 'Generar Prescripción' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class PrescriptionFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private apiService = inject(ApiService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private notificationService = inject(NotificationService);
  
  patientId: string = '';
  patientName: string = '';
  isSaving = false;
  
  mealTypes = [
    { key: 'breakfast', name: 'Desayuno', icon: '🌅' },
    { key: 'morningSnack', name: 'Media Mañana', icon: '🍎' },
    { key: 'lunch', name: 'Almuerzo', icon: '🥗' },
    { key: 'afternoonSnack', name: 'Merienda', icon: '🍌' },
    { key: 'dinner', name: 'Cena', icon: '🍽️' }
  ];
  
  prescriptionForm: FormGroup;
  mealItemsForms: { [key: string]: FormArray } = {};
  
  constructor() {
    this.prescriptionForm = this.fb.group({
      totalCalories: [2000, Validators.required],
      proteinGrams: [150, Validators.required],
      carbsGrams: [200, Validators.required],
      fatsGrams: [65, Validators.required],
      fiberGrams: [25],
      restrictions: [''],
      recommendations: [''],
      supplements: [''],
      notes: [''],
      validUntil: [this.getDefaultValidUntil()]
    });
    
    this.mealTypes.forEach(meal => {
      this.mealItemsForms[meal.key] = this.fb.array([]);
      this.prescriptionForm.addControl(`${meal.key}Items`, this.mealItemsForms[meal.key]);
    });
  }
  
  getDefaultValidUntil(): string {
    const date = new Date();
    date.setMonth(date.getMonth() + 3);
    return date.toISOString().split('T')[0];
  }
  
  getMealItems(mealKey: string): FormArray {
    return this.prescriptionForm.get(`${mealKey}Items`) as FormArray;
  }
  
  addFoodToMeal(mealKey: string): void {
    const items = this.getMealItems(mealKey);
    items.push(this.fb.group({
      foodName: ['', Validators.required],
      portion: [''],
      grams: [100],
      calories: [0]
    }));
  }
  
  removeFoodFromMeal(mealKey: string, index: number): void {
    const items = this.getMealItems(mealKey);
    items.removeAt(index);
  }
  
  ngOnInit(): void {
    this.patientId = this.route.snapshot.paramMap.get('id') || '';
    this.loadPatientInfo();
  }
  
  loadPatientInfo(): void {
    this.apiService.getPatientById(this.patientId).subscribe({
      next: (res) => {
        if (res.success) this.patientName = res.data.fullName;
      }
    });
  }
  
  savePrescription(): void {
    if (this.prescriptionForm.invalid) return;
    
    this.isSaving = true;
    const formValue = this.prescriptionForm.value;
    
    const dailyMealPlan: any = {};
    this.mealTypes.forEach(meal => {
      dailyMealPlan[meal.key] = this.prescriptionForm.get(`${meal.key}Items`)?.value || [];
    });
    
    const prescriptionData = {
      patientId: this.patientId,
      macroTargets: {
        totalCalories: formValue.totalCalories,
        proteinGrams: formValue.proteinGrams,
        carbsGrams: formValue.carbsGrams,
        fatsGrams: formValue.fatsGrams,
        fiberGrams: formValue.fiberGrams
      },
      dailyMealPlan,
      restrictions: formValue.restrictions ? formValue.restrictions.split('\n') : [],
      recommendations: formValue.recommendations ? formValue.recommendations.split('\n') : [],
      supplements: formValue.supplements ? formValue.supplements.split('\n') : [],
      notes: formValue.notes,
      validUntil: new Date(formValue.validUntil)
    };
    
    this.apiService.post('/prescriptions', prescriptionData).subscribe({
      next: () => {
        this.notificationService.showSuccess('Prescripción generada exitosamente');
        this.router.navigate(['/doctor/patients', this.patientId]);
        this.isSaving = false;
      },
      error: () => {
        this.isSaving = false;
        this.notificationService.showError('Error al generar prescripción');
      }
    });
  }
  
  cancel(): void {
    this.router.navigate(['/doctor/patients', this.patientId]);
  }
}