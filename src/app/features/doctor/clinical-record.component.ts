// src/app/features/doctor/clinical-record-form.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-clinical-record-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="max-w-4xl mx-auto">
      <div class="bg-white rounded-xl shadow-sm p-6">
        <h2 class="text-xl font-bold text-gray-800 mb-4">
          {{ isEdit ? '✏️ Editar Expediente' : '📋 Nuevo Expediente Clínico' }}
        </h2>
        <p class="text-gray-500 mb-6">Paciente: {{ patientName }}</p>
        
        <form [formGroup]="recordForm" (ngSubmit)="saveRecord()" class="space-y-6">
          <!-- Datos Antropométricos -->
          <div class="border rounded-lg p-4">
            <h3 class="font-semibold text-gray-700 mb-3">📏 Datos Antropométricos</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="input-label">Peso (kg) *</label>
                <input type="number" step="0.1" formControlName="weight" class="input-field">
              </div>
              <div>
                <label class="input-label">Altura (cm) *</label>
                <input type="number" step="0.1" formControlName="height" class="input-field">
              </div>
              <div>
                <label class="input-label">Circunferencia de Cintura (cm)</label>
                <input type="number" step="0.1" formControlName="waistCircumference" class="input-field">
              </div>
              <div>
                <label class="input-label">Circunferencia de Cadera (cm)</label>
                <input type="number" step="0.1" formControlName="hipCircumference" class="input-field">
              </div>
              <div>
                <label class="input-label">Circunferencia de Cuello (cm)</label>
                <input type="number" step="0.1" formControlName="neckCircumference" class="input-field">
              </div>
            </div>
          </div>
          
          <!-- Signos Vitales -->
          <div class="border rounded-lg p-4">
            <h3 class="font-semibold text-gray-700 mb-3">❤️ Signos Vitales</h3>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label class="input-label">Presión Arterial (Sistólica)</label>
                <input type="number" formControlName="bloodPressureSystolic" class="input-field">
              </div>
              <div>
                <label class="input-label">Presión Arterial (Diastólica)</label>
                <input type="number" formControlName="bloodPressureDiastolic" class="input-field">
              </div>
              <div>
                <label class="input-label">Frecuencia Cardíaca</label>
                <input type="number" formControlName="heartRate" class="input-field">
              </div>
            </div>
          </div>
          
          <!-- Exámenes de Laboratorio -->
          <div class="border rounded-lg p-4">
            <h3 class="font-semibold text-gray-700 mb-3">🧪 Exámenes de Laboratorio</h3>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label class="input-label">Hemoglobina (g/dL)</label>
                <input type="number" step="0.1" formControlName="hemoglobin" class="input-field">
              </div>
              <div>
                <label class="input-label">Glucosa (mg/dL)</label>
                <input type="number" formControlName="glucose" class="input-field">
              </div>
              <div>
                <label class="input-label">HbA1c (%)</label>
                <input type="number" step="0.1" formControlName="hba1c" class="input-field">
              </div>
              <div>
                <label class="input-label">Colesterol Total (mg/dL)</label>
                <input type="number" formControlName="totalCholesterol" class="input-field">
              </div>
              <div>
                <label class="input-label">LDL (mg/dL)</label>
                <input type="number" formControlName="ldl" class="input-field">
              </div>
              <div>
                <label class="input-label">HDL (mg/dL)</label>
                <input type="number" formControlName="hdl" class="input-field">
              </div>
              <div>
                <label class="input-label">Triglicéridos (mg/dL)</label>
                <input type="number" formControlName="triglycerides" class="input-field">
              </div>
              <div>
                <label class="input-label">Vitamina D (ng/mL)</label>
                <input type="number" step="0.1" formControlName="vitaminD" class="input-field">
              </div>
              <div>
                <label class="input-label">Vitamina B12 (pg/mL)</label>
                <input type="number" formControlName="vitaminB12" class="input-field">
              </div>
              <div>
                <label class="input-label">Creatinina (mg/dL)</label>
                <input type="number" step="0.1" formControlName="creatinine" class="input-field">
              </div>
              <div>
                <label class="input-label">Ácido Úrico (mg/dL)</label>
                <input type="number" step="0.1" formControlName="uricAcid" class="input-field">
              </div>
              <div>
                <label class="input-label">TSH (mIU/L)</label>
                <input type="number" step="0.1" formControlName="tsh" class="input-field">
              </div>
            </div>
          </div>
          
          <!-- Estilo de Vida -->
          <div class="border rounded-lg p-4">
            <h3 class="font-semibold text-gray-700 mb-3">🏃 Estilo de Vida</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="input-label">Actividad Física</label>
                <select formControlName="physicalActivity" class="input-field">
                  <option value="sedentary">Sedentario</option>
                  <option value="light">Ligero</option>
                  <option value="moderate">Moderado</option>
                  <option value="active">Activo</option>
                  <option value="very_active">Muy Activo</option>
                </select>
              </div>
              <div>
                <label class="input-label">Horas de Sueño</label>
                <input type="number" step="0.5" formControlName="sleepHours" class="input-field">
              </div>
              <div>
                <label class="input-label">Nivel de Estrés (1-5)</label>
                <input type="range" min="1" max="5" formControlName="stressLevel" class="w-full">
                <span class="text-sm">{{ recordForm.get('stressLevel')?.value }}/5</span>
              </div>
            </div>
          </div>
          
          <!-- Preferencias Dietéticas -->
          <div class="border rounded-lg p-4">
            <h3 class="font-semibold text-gray-700 mb-3">🥗 Preferencias Dietéticas</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="input-label">Tipo de Dieta</label>
                <select formControlName="dietType" class="input-field">
                  <option value="omnivore">Omnívoro</option>
                  <option value="vegetarian">Vegetariano</option>
                  <option value="vegan">Vegano</option>
                  <option value="keto">Keto</option>
                  <option value="paleo">Paleo</option>
                </select>
              </div>
              <div>
                <label class="input-label">Alergias</label>
                <input type="text" formControlName="allergies" placeholder="Separar por comas" class="input-field">
              </div>
              <div>
                <label class="input-label">Intolerancias</label>
                <input type="text" formControlName="intolerances" placeholder="Separar por comas" class="input-field">
              </div>
              <div>
                <label class="input-label">Comidas por Día</label>
                <input type="number" formControlName="mealFrequency" class="input-field">
              </div>
            </div>
          </div>
          
          <!-- Notas -->
          <div>
            <label class="input-label">Notas adicionales</label>
            <textarea rows="3" formControlName="notes" class="input-field"></textarea>
          </div>
          
          <div class="flex justify-end space-x-3">
            <button type="button" (click)="cancel()" class="btn-outline">Cancelar</button>
            <button type="submit" class="btn-primary" [disabled]="recordForm.invalid || isSaving">
              {{ isSaving ? 'Guardando...' : 'Guardar Expediente' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class ClinicalRecordComponent implements OnInit {
  private fb = inject(FormBuilder);
  private apiService = inject(ApiService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private notificationService = inject(NotificationService);
  
  patientId: string = '';
  patientName: string = '';
  isEdit = false;
  recordId: string = '';
  isSaving = false;
  
  recordForm: FormGroup;
  
  constructor() {
    this.recordForm = this.fb.group({
      weight: ['', Validators.required],
      height: ['', Validators.required],
      waistCircumference: [''],
      hipCircumference: [''],
      neckCircumference: [''],
      bloodPressureSystolic: [''],
      bloodPressureDiastolic: [''],
      heartRate: [''],
      hemoglobin: [''],
      glucose: [''],
      hba1c: [''],
      totalCholesterol: [''],
      ldl: [''],
      hdl: [''],
      triglycerides: [''],
      vitaminD: [''],
      vitaminB12: [''],
      creatinine: [''],
      uricAcid: [''],
      tsh: [''],
      physicalActivity: ['moderate'],
      sleepHours: [''],
      stressLevel: [3],
      dietType: ['omnivore'],
      allergies: [''],
      intolerances: [''],
      mealFrequency: [4],
      notes: ['']
    });
  }
  
  ngOnInit(): void {
    this.patientId = this.route.snapshot.paramMap.get('id') || '';
    this.recordId = this.route.snapshot.paramMap.get('recordId') || '';
    this.isEdit = !!this.recordId;
    this.loadPatientInfo();
    if (this.isEdit) this.loadRecord();
  }
  
  loadPatientInfo(): void {
    this.apiService.getPatientById(this.patientId).subscribe({
      next: (res) => {
        if (res.success) this.patientName = res.data.fullName;
      }
    });
  }
  
  loadRecord(): void {
    this.apiService.get(`/clinical/${this.recordId}`).subscribe({
      next: (res) => {
        if (res.success) {
          const data = res.data;
          this.recordForm.patchValue({
            // weight: data.anthropometry?.weight,
            // height: data.anthropometry?.height,
            // waistCircumference: data.anthropometry?.waistCircumference,
            // hipCircumference: data.anthropometry?.hipCircumference,
            // neckCircumference: data.anthropometry?.neckCircumference,
            // bloodPressureSystolic: data.vitals?.bloodPressureSystolic,
            // bloodPressureDiastolic: data.vitals?.bloodPressureDiastolic,
            // heartRate: data.vitals?.heartRate,
            // ...data.labs?.blood,
            // physicalActivity: data.lifestyle?.physicalActivity,
            // sleepHours: data.lifestyle?.sleepHours,
            // stressLevel: data.lifestyle?.stressLevel,
            // dietType: data.dietaryPreferences?.dietType,
            // allergies: data.dietaryPreferences?.allergies?.join(', '),
            // intolerances: data.dietaryPreferences?.intolerances?.join(', '),
            // mealFrequency: data.dietaryPreferences?.mealFrequency,
            // notes: data.notes
          });
        }
      }
    });
  }
  
  saveRecord(): void {
    if (this.recordForm.invalid) return;
    
    this.isSaving = true;
    const formValue = this.recordForm.value;
    
    const recordData = {
      anthropometry: {
        weight: formValue.weight,
        height: formValue.height,
        waistCircumference: formValue.waistCircumference,
        hipCircumference: formValue.hipCircumference,
        neckCircumference: formValue.neckCircumference
      },
      vitals: {
        bloodPressureSystolic: formValue.bloodPressureSystolic,
        bloodPressureDiastolic: formValue.bloodPressureDiastolic,
        heartRate: formValue.heartRate
      },
      labs: {
        blood: {
          hemoglobin: formValue.hemoglobin,
          glucose: formValue.glucose,
          hba1c: formValue.hba1c,
          totalCholesterol: formValue.totalCholesterol,
          ldl: formValue.ldl,
          hdl: formValue.hdl,
          triglycerides: formValue.triglycerides,
          vitaminD: formValue.vitaminD,
          vitaminB12: formValue.vitaminB12,
          creatinine: formValue.creatinine,
          uricAcid: formValue.uricAcid,
          tsh: formValue.tsh
        }
      },
      lifestyle: {
        physicalActivity: formValue.physicalActivity,
        sleepHours: formValue.sleepHours,
        stressLevel: formValue.stressLevel
      },
      dietaryPreferences: {
        dietType: formValue.dietType,
        allergies: formValue.allergies ? formValue.allergies.split(',').map((a: string) => a.trim()) : [],
        intolerances: formValue.intolerances ? formValue.intolerances.split(',').map((i: string) => i.trim()) : [],
        mealFrequency: formValue.mealFrequency
      },
      notes: formValue.notes
    };
    
    const request = this.isEdit 
      ? this.apiService.put(`/clinical/${this.recordId}`, recordData)
      : this.apiService.post(`/clinical/patient/${this.patientId}`, recordData);
    
    request.subscribe({
      next: () => {
        this.notificationService.showSuccess(this.isEdit ? 'Expediente actualizado' : 'Expediente creado');
        this.router.navigate(['/doctor/patients', this.patientId, 'clinical-records']);
        this.isSaving = false;
      },
      error: () => {
        this.isSaving = false;
        this.notificationService.showError('Error al guardar expediente');
      }
    });
  }
  
  cancel(): void {
    this.router.navigate(['/doctor/patients', this.patientId, 'clinical-records']);
  }
}