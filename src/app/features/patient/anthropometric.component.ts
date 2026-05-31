
import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AnthropometricService } from '../../core/services/anthropometric.service';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-anthropometric-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="max-w-4xl mx-auto space-y-6">
      <!-- Header -->
      <div class="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-6 text-white">
        <h1 class="text-2xl font-bold">📏 Medidas Antropométricas</h1>
        <p class="text-primary-100 mt-1">Registro completo de medidas corporales</p>
      </div>
      
      <div class="bg-white rounded-xl shadow-sm p-6">
        <form [formGroup]="measurementForm" (ngSubmit)="saveMeasurement()" class="space-y-6">
          
          <!-- Sección 1: Datos Básicos -->
          <div class="border rounded-lg p-4">
            <h3 class="font-semibold text-gray-800 mb-4 flex items-center">
              <span class="text-xl mr-2">📋</span> Datos Básicos
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label class="input-label">Fecha *</label>
                <input type="date" formControlName="recordDate" class="input-field">
              </div>
              <div>
                <label class="input-label">Peso (kg) *</label>
                <input type="number" step="0.1" formControlName="weight" class="input-field" placeholder="Ej: 70.5">
              </div>
              <div>
                <label class="input-label">Altura (cm) *</label>
                <input type="number" step="0.1" formControlName="height" class="input-field" placeholder="Ej: 165">
              </div>
              <div>
                <label class="input-label">Edad (años) *</label>
                <input type="number" formControlName="age" class="input-field" placeholder="Ej: 30">
              </div>
              <div>
                <label class="input-label">Sexo *</label>
                <select formControlName="sex" class="input-field">
                  <option value="male">Masculino</option>
                  <option value="female">Femenino</option>
                  <option value="other">Otro</option>
                </select>
              </div>
              <div>
                <label class="input-label">Nivel de Actividad *</label>
                <select formControlName="activityLevel" class="input-field">
                  <option value="sedentary">Sedentario (poco o ningún ejercicio)</option>
                  <option value="light">Ligero (ejercicio 1-3 días/semana)</option>
                  <option value="moderate">Moderado (ejercicio 3-5 días/semana)</option>
                  <option value="active">Activo (ejercicio 6-7 días/semana)</option>
                  <option value="very_active">Muy activo (ejercicio diario + trabajo físico)</option>
                </select>
              </div>
            </div>
          </div>
          
          <!-- Sección 2: Circunferencias -->
          <div class="border rounded-lg p-4">
            <h3 class="font-semibold text-gray-800 mb-4 flex items-center">
              <span class="text-xl mr-2">📐</span> Circunferencias (cm)
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label class="input-label">Cintura *</label>
                <input type="number" step="0.1" formControlName="waistCircumference" class="input-field" placeholder="Ej: 80">
                <p class="text-xs text-gray-500 mt-1">Medir a la altura del ombligo</p>
              </div>
              <div>
                <label class="input-label">Cadera *</label>
                <input type="number" step="0.1" formControlName="hipCircumference" class="input-field" placeholder="Ej: 95">
                <p class="text-xs text-gray-500 mt-1">Parte más ancha de los glúteos</p>
              </div>
              <div>
                <label class="input-label">Cuello</label>
                <input type="number" step="0.1" formControlName="neckCircumference" class="input-field" placeholder="Ej: 35">
              </div>
              <div>
                <label class="input-label">Pecho</label>
                <input type="number" step="0.1" formControlName="chestCircumference" class="input-field" placeholder="Ej: 90">
              </div>
              <div>
                <label class="input-label">Brazo</label>
                <input type="number" step="0.1" formControlName="armCircumference" class="input-field" placeholder="Ej: 30">
              </div>
              <div>
                <label class="input-label">Muslo</label>
                <input type="number" step="0.1" formControlName="thighCircumference" class="input-field" placeholder="Ej: 55">
              </div>
              <div>
                <label class="input-label">Pantorrilla</label>
                <input type="number" step="0.1" formControlName="calfCircumference" class="input-field" placeholder="Ej: 35">
              </div>
            </div>
          </div>
          
          <!-- Sección 3: Pliegues Cutáneos -->
          <div class="border rounded-lg p-4">
            <h3 class="font-semibold text-gray-800 mb-4 flex items-center">
              <span class="text-xl mr-2">📏</span> Pliegues Cutáneos (mm)
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label class="input-label">Pliegue Tricipital</label>
                <input type="number" step="0.1" formControlName="skinfoldsTricipital" class="input-field" placeholder="mm">
              </div>
              <div>
                <label class="input-label">Pliegue Subescapular</label>
                <input type="number" step="0.1" formControlName="skinfoldsSubscapular" class="input-field" placeholder="mm">
              </div>
              <div>
                <label class="input-label">Pliegue Pectoral</label>
                <input type="number" step="0.1" formControlName="skinfoldsPectoral" class="input-field" placeholder="mm">
              </div>
              <div>
                <label class="input-label">Pliegue Abdominal</label>
                <input type="number" step="0.1" formControlName="skinfoldsAbdominal" class="input-field" placeholder="mm">
              </div>
              <div>
                <label class="input-label">Pliegue Suprailíaco</label>
                <input type="number" step="0.1" formControlName="skinfoldsSuprailiac" class="input-field" placeholder="mm">
              </div>
              <div>
                <label class="input-label">Pliegue Muslo</label>
                <input type="number" step="0.1" formControlName="skinfoldsThigh" class="input-field" placeholder="mm">
              </div>
            </div>
          </div>
          
          <!-- Sección 4: Diámetros Óseos -->
          <div class="border rounded-lg p-4">
            <h3 class="font-semibold text-gray-800 mb-4 flex items-center">
              <span class="text-xl mr-2">🦴</span> Diámetros Óseos (cm)
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label class="input-label">Muñeca</label>
                <input type="number" step="0.1" formControlName="boneWrist" class="input-field" placeholder="cm">
              </div>
              <div>
                <label class="input-label">Codo</label>
                <input type="number" step="0.1" formControlName="boneElbow" class="input-field" placeholder="cm">
              </div>
              <div>
                <label class="input-label">Rodilla</label>
                <input type="number" step="0.1" formControlName="boneKnee" class="input-field" placeholder="cm">
              </div>
              <div>
                <label class="input-label">Tobillo</label>
                <input type="number" step="0.1" formControlName="boneAnkle" class="input-field" placeholder="cm">
              </div>
            </div>
          </div>
          
          <!-- Sección 5: Resultados Calculados -->
          <div class="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4">
            <h3 class="font-semibold text-gray-800 mb-4 flex items-center">
              <span class="text-xl mr-2">📊</span> Indicadores Calculados
            </h3>
            <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              <div class="text-center p-2 bg-white rounded-lg">
                <p class="text-xs text-gray-500">IMC</p>
                <p class="text-xl font-bold text-primary-600">{{ calculatedBMI || '—' }}</p>
                <p class="text-xs">{{ calculatedBMICategory || '' }}</p>
              </div>
              <div class="text-center p-2 bg-white rounded-lg">
                <p class="text-xs text-gray-500">% Grasa</p>
                <p class="text-xl font-bold text-primary-600">{{ calculatedBodyFat || '—' }}%</p>
              </div>
              <div class="text-center p-2 bg-white rounded-lg">
                <p class="text-xs text-gray-500">Masa Magra</p>
                <p class="text-xl font-bold text-primary-600">{{ calculatedLeanMass || '—' }} kg</p>
              </div>
              <div class="text-center p-2 bg-white rounded-lg">
                <p class="text-xs text-gray-500">Masa Grasa</p>
                <p class="text-xl font-bold text-primary-600">{{ calculatedFatMass || '—' }} kg</p>
              </div>
              <div class="text-center p-2 bg-white rounded-lg">
                <p class="text-xs text-gray-500">Relación C/C</p>
                <p class="text-xl font-bold text-primary-600">{{ calculatedWHR || '—' }}</p>
                <p class="text-xs">{{ calculatedWHRRisk || '' }}</p>
              </div>
              <div class="text-center p-2 bg-white rounded-lg">
                <p class="text-xs text-gray-500">TMB</p>
                <p class="text-xl font-bold text-primary-600">{{ calculatedBMR || '—' }} kcal</p>
              </div>
              <div class="text-center p-2 bg-white rounded-lg">
                <p class="text-xs text-gray-500">GET</p>
                <p class="text-xl font-bold text-primary-600">{{ calculatedTEE || '—' }} kcal</p>
              </div>
              <div class="text-center p-2 bg-white rounded-lg">
                <p class="text-xs text-gray-500">Peso Ideal</p>
                <p class="text-xl font-bold text-primary-600">{{ calculatedIdealWeight || '—' }} kg</p>
              </div>
            </div>
          </div>
          
          <!-- Notas -->
          <div>
            <label class="input-label">Notas adicionales</label>
            <textarea formControlName="notes" rows="2" class="input-field" placeholder="Observaciones adicionales..."></textarea>
          </div>
          
          <!-- Botones -->
          <div class="flex justify-between items-center pt-4">
            <button type="button" (click)="goBack()" class="btn-outline">Cancelar</button>
            <div class="flex gap-3">
              <button type="submit" class="btn-primary" [disabled]="isSaving">
                {{ isSaving ? 'Guardando...' : (isEdit ? 'Actualizar' : 'Guardar') }}
              </button>
              <button *ngIf="isEdit" type="button" (click)="deleteMeasurement()" class="btn-danger">
                Eliminar
              </button>
            </div>
          </div>
        </form>
      </div>
      
      <!-- Historial de mediciones -->
      <div *ngIf="measurementHistory.length > 0" class="bg-white rounded-xl shadow-sm p-6">
        <h3 class="font-semibold text-gray-800 mb-4">📜 Historial de Mediciones</h3>
        <div class="space-y-2">
          <div *ngFor="let m of measurementHistory" class="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer" (click)="loadMeasurementById(m.id)">
            <div>
              <p class="font-medium">{{ m.recordDate | date:'dd/MM/yyyy' }}</p>
              <p class="text-sm text-gray-500">Peso: {{ m.weight }} kg | IMC: {{ m.calculated?.bmi }}</p>
            </div>
            <span class="text-primary-600">Ver →</span>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AnthropometricFormComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private anthropometricService = inject(AnthropometricService);
  private apiService = inject(ApiService);
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private notificationService = inject(NotificationService);
  
  measurementForm: FormGroup;
  isEdit = false;
  isSaving = false;
  measurementId: string | null = null;
  patientId: string = '';
  measurementHistory: any[] = [];
  
  // Resultados calculados en tiempo real
  calculatedBMI: number | null = null;
  calculatedBMICategory: string = '';
  calculatedBodyFat: number | null = null;
  calculatedLeanMass: number | null = null;
  calculatedFatMass: number | null = null;
  calculatedWHR: number | null = null;
  calculatedWHRRisk: string | null = null;
  calculatedBMR: number | null = null;
  calculatedTEE: number | null = null;
  calculatedIdealWeight: number | null = null;
  
  constructor() {
    this.measurementForm = this.fb.group({
      recordDate: [new Date().toISOString().split('T')[0], Validators.required],
      weight: ['', [Validators.required, Validators.min(20), Validators.max(300)]],
      height: ['', [Validators.required, Validators.min(50), Validators.max(250)]],
      age: ['', [Validators.required, Validators.min(1), Validators.max(120)]],
      sex: ['male', Validators.required],
      activityLevel: ['moderate', Validators.required],
      
      // Circunferencias
      waistCircumference: ['', [Validators.min(30), Validators.max(200)]],
      hipCircumference: ['', [Validators.min(30), Validators.max(200)]],
      neckCircumference: ['', [Validators.min(20), Validators.max(80)]],
      chestCircumference: [''],
      armCircumference: [''],
      thighCircumference: [''],
      calfCircumference: [''],
      
      // Pliegues
      skinfoldsTricipital: [''],
      skinfoldsSubscapular: [''],
      skinfoldsPectoral: [''],
      skinfoldsAbdominal: [''],
      skinfoldsSuprailiac: [''],
      skinfoldsThigh: [''],
      
      // Diámetros
      boneWrist: [''],
      boneElbow: [''],
      boneKnee: [''],
      boneAnkle: [''],
      
      notes: ['']
    });
    
    // Escuchar cambios para recalcular indicadores
    this.measurementForm.valueChanges.subscribe(() => {
      this.calculateIndicators();
    });
  }
  
  ngOnInit(): void {
    this.patientId = this.route.snapshot.paramMap.get('patientId') || this.authService.getUserId() || '';
    this.measurementId = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!this.measurementId;
    
    if (this.isEdit && this.measurementId) {
      this.loadMeasurement();
    }
    this.loadHistory();
  }
  
  ngOnDestroy(): void {
    // Limpiar suscripciones si es necesario
  }
  
  calculateIndicators(): void {
    const formValue = this.measurementForm.value;
    
    // IMC
    const heightM = (formValue.height || 1) / 100;
    const bmi = (formValue.weight || 0) / (heightM * heightM);
    
    // Categoría IMC
    let bmiCategory = '';
    if (bmi < 18.5) bmiCategory = 'Bajo peso';
    else if (bmi < 25) bmiCategory = 'Peso normal';
    else if (bmi < 30) bmiCategory = 'Sobrepeso';
    else if (bmi < 35) bmiCategory = 'Obesidad grado I';
    else if (bmi < 40) bmiCategory = 'Obesidad grado II';
    else bmiCategory = 'Obesidad grado III';
    
    // % Grasa (método simplificado)
    let bodyFat = null;
    if (formValue.sex === 'male') {
      bodyFat = 1.20 * bmi + 0.23 * (formValue.age || 0) - 10.8;
    } else {
      bodyFat = 1.20 * bmi + 0.23 * (formValue.age || 0) - 5.4;
    }
    bodyFat = Math.min(Math.max(Math.round(bodyFat * 10) / 10, 5), 50);
    
    const leanMass = bodyFat ? (formValue.weight || 0) * (1 - bodyFat / 100) : null;
    const fatMass = bodyFat ? (formValue.weight || 0) - (leanMass || 0) : null;
    
    // Relación cintura-cadera
    let whr = null;
    let whrRisk = null;
    if (formValue.waistCircumference && formValue.hipCircumference) {
      whr = formValue.waistCircumference / formValue.hipCircumference;
      if (formValue.sex === 'male') {
        if (whr < 0.85) whrRisk = 'Bajo riesgo';
        else if (whr < 0.90) whrRisk = 'Riesgo moderado';
        else whrRisk = 'Alto riesgo cardiovascular';
      } else {
        if (whr < 0.75) whrRisk = 'Bajo riesgo';
        else if (whr < 0.80) whrRisk = 'Riesgo moderado';
        else whrRisk = 'Alto riesgo cardiovascular';
      }
      whr = Math.round(whr * 100) / 100;
    }
    
    // TMB
    let bmr = 0;
    if (formValue.sex === 'male') {
      bmr = 10 * (formValue.weight || 0) + 6.25 * (formValue.height || 0) - 5 * (formValue.age || 0) + 5;
    } else {
      bmr = 10 * (formValue.weight || 0) + 6.25 * (formValue.height || 0) - 5 * (formValue.age || 0) - 161;
    }
    
    // Factor de actividad
    const activityFactors: Record<string, number> = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      active: 1.725,
      very_active: 1.9
    };
    const tee = bmr * (activityFactors[formValue.activityLevel] || 1.55);
    
    // Peso ideal (Devine)
    let idealWeight = 0;
    if (formValue.sex === 'male') {
      idealWeight = 50 + 2.3 * ((formValue.height || 0) - 152.4) / 2.54;
    } else {
      idealWeight = 45.5 + 2.3 * ((formValue.height || 0) - 152.4) / 2.54;
    }
    idealWeight = Math.round(idealWeight * 10) / 10;
    
    this.calculatedBMI = Math.round(bmi * 10) / 10;
    this.calculatedBMICategory = bmiCategory;
    this.calculatedBodyFat = bodyFat;
    this.calculatedLeanMass = leanMass ? Math.round(leanMass * 10) / 10 : null;
    this.calculatedFatMass = fatMass ? Math.round(fatMass * 10) / 10 : null;
    this.calculatedWHR = whr;
    this.calculatedWHRRisk = whrRisk;
    this.calculatedBMR = Math.round(bmr);
    this.calculatedTEE = Math.round(tee);
    this.calculatedIdealWeight = idealWeight;
  }
  
  loadMeasurement(): void {
    this.anthropometricService.getMeasurementById(this.measurementId!).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          const data = res.data;
          this.measurementForm.patchValue({
            recordDate: new Date(data.recordDate).toISOString().split('T')[0],
            weight: data.weight,
            height: data.height,
            age: data.age,
            sex: data.sex,
            activityLevel: data.activityLevel,
            waistCircumference: data.waistCircumference,
            hipCircumference: data.hipCircumference,
            neckCircumference: data.neckCircumference,
            chestCircumference: data.chestCircumference,
            armCircumference: data.armCircumference,
            thighCircumference: data.thighCircumference,
            calfCircumference: data.calfCircumference,
            skinfoldsTricipital: data.skinfolds?.tricipital,
            skinfoldsSubscapular: data.skinfolds?.subscapular,
            skinfoldsPectoral: data.skinfolds?.pectoral,
            skinfoldsAbdominal: data.skinfolds?.abdominal,
            skinfoldsSuprailiac: data.skinfolds?.suprailiac,
            skinfoldsThigh: data.skinfolds?.thigh,
            boneWrist: data.boneDiameters?.wrist,
            boneElbow: data.boneDiameters?.elbow,
            boneKnee: data.boneDiameters?.knee,
            boneAnkle: data.boneDiameters?.ankle,
            notes: data.notes
          });
        }
      }
    });
  }
  
  loadMeasurementById(id: string): void {
    this.router.navigate(['/patient/anthropometric', id]);
  }
  
  loadHistory(): void {
    this.anthropometricService.getMeasurementHistory(this.patientId, 10).subscribe({
      next: (res) => {
        if (res.success) this.measurementHistory = res.data || [];
      }
    });
  }
  
  saveMeasurement(): void {
    if (this.measurementForm.invalid) {
      this.notificationService.showError('Por favor completa los campos requeridos');
      return;
    }
    
    this.isSaving = true;
    const formValue = this.measurementForm.value;
    
    const measurementData = {
      patientId: this.patientId,
      recordDate: new Date(formValue.recordDate),
      weight: formValue.weight,
      height: formValue.height,
      age: formValue.age,
      sex: formValue.sex,
      activityLevel: formValue.activityLevel,
      waistCircumference: formValue.waistCircumference,
      hipCircumference: formValue.hipCircumference,
      neckCircumference: formValue.neckCircumference,
      chestCircumference: formValue.chestCircumference,
      armCircumference: formValue.armCircumference,
      thighCircumference: formValue.thighCircumference,
      calfCircumference: formValue.calfCircumference,
      skinfolds: {
        tricipital: formValue.skinfoldsTricipital,
        subscapular: formValue.skinfoldsSubscapular,
        pectoral: formValue.skinfoldsPectoral,
        abdominal: formValue.skinfoldsAbdominal,
        suprailiac: formValue.skinfoldsSuprailiac,
        thigh: formValue.skinfoldsThigh
      },
      boneDiameters: {
        wrist: formValue.boneWrist,
        elbow: formValue.boneElbow,
        knee: formValue.boneKnee,
        ankle: formValue.boneAnkle
      },
      calculated: {
        bmi: this.calculatedBMI || 0,
        bmiCategory: this.calculatedBMICategory,
        bodyFatPercentage: this.calculatedBodyFat,
        leanMassKg: this.calculatedLeanMass,
        fatMassKg: this.calculatedFatMass,
        waistToHipRatio: this.calculatedWHR,
        whrRisk: this.calculatedWHRRisk,
        bmr: this.calculatedBMR || 0,
        tee: this.calculatedTEE || 0,
        idealWeight: this.calculatedIdealWeight || 0,
        adjustedWeight: (this.calculatedIdealWeight || 0) + ((formValue.weight || 0) - (this.calculatedIdealWeight || 0)) * 0.25
      },
      notes: formValue.notes
    };
    
    const request = this.isEdit && this.measurementId
      ? this.anthropometricService.updateMeasurement(this.measurementId, measurementData)
      : this.anthropometricService.createMeasurement(measurementData);
    
    request.subscribe({
      next: () => {
        this.notificationService.showSuccess(this.isEdit ? 'Medidas actualizadas' : 'Medidas guardadas');
        this.goBack();
        this.isSaving = false;
      },
      error: () => {
        this.isSaving = false;
        this.notificationService.showError('Error al guardar las medidas');
      }
    });
  }
  
  deleteMeasurement(): void {
    if (confirm('¿Estás seguro de eliminar estas medidas?')) {
      this.anthropometricService.deleteMeasurement(this.measurementId!).subscribe({
        next: () => {
          this.notificationService.showSuccess('Medidas eliminadas');
          this.goBack();
        },
        error: () => this.notificationService.showError('Error al eliminar')
      });
    }
  }
  
  goBack(): void {
    this.router.navigate(['/patient/dashboard']);
  }
}