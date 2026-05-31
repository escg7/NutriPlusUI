// src/app/features/doctor/patient-form.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-patient-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="bg-white rounded-xl shadow-sm p-6">
      <h2 class="text-xl font-bold text-gray-800 mb-4">{{ isEdit ? '✏️ Editar Paciente' : '➕ Nuevo Paciente' }}</h2>
      
      <form [formGroup]="patientForm" (ngSubmit)="savePatient()" class="space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="input-label">Nombre Completo *</label>
            <input type="text" formControlName="fullName" class="input-field">
            <div *ngIf="patientForm.get('fullName')?.touched && patientForm.get('fullName')?.invalid" class="input-error">
              Nombre requerido
            </div>
          </div>
          
          <div>
            <label class="input-label">Email *</label>
            <input type="email" formControlName="email" class="input-field">
            <div *ngIf="patientForm.get('email')?.touched && patientForm.get('email')?.invalid" class="input-error">
              Email inválido
            </div>
          </div>
          
          <div>
            <label class="input-label">Teléfono</label>
            <input type="tel" formControlName="phone" class="input-field">
          </div>
          
          <div>
            <label class="input-label">Fecha de Nacimiento</label>
            <input type="date" formControlName="birthDate" class="input-field">
          </div>
          
          <div>
            <label class="input-label">Sexo</label>
            <select formControlName="sex" class="input-field">
              <option value="">Seleccionar</option>
              <option value="male">Masculino</option>
              <option value="female">Femenino</option>
            </select>
          </div>
          
          <div>
            <label class="input-label">País</label>
            <select formControlName="countryCode" class="input-field">
              <option value="ES">🇪🇸 España</option>
              <option value="MX">🇲🇽 México</option>
              <option value="AR">🇦🇷 Argentina</option>
              <option value="CO">🇨🇴 Colombia</option>
              <option value="PE">🇵🇪 Perú</option>
              <option value="CL">🇨🇱 Chile</option>
              <option value="US">🇺🇸 Estados Unidos</option>
            </select>
          </div>
        </div>
        
        <div class="flex justify-end space-x-3 pt-4">
          <button type="button" (click)="cancel()" class="btn-outline">Cancelar</button>
          <button type="submit" class="btn-primary" [disabled]="patientForm.invalid || isSaving">
            {{ isSaving ? 'Guardando...' : (isEdit ? 'Actualizar' : 'Crear Paciente') }}
          </button>
        </div>
      </form>
    </div>
  `
})
export class PatientComponent implements OnInit {
  private fb = inject(FormBuilder);
  private apiService = inject(ApiService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private notificationService = inject(NotificationService);
  
  patientForm: FormGroup;
  isEdit = false;
  patientId: string | null = null;
  isSaving = false;
  
  constructor() {
    this.patientForm = this.fb.group({
      fullName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      birthDate: [''],
      sex: [''],
      countryCode: ['ES']
    });
  }
  
  ngOnInit(): void {
    this.patientId = this.route.snapshot.paramMap.get('id');
    if (this.patientId) {
      this.isEdit = true;
      this.loadPatient();
    }
  }
  
  loadPatient(): void {
    this.apiService.getPatientById(this.patientId!).subscribe({
      next: (res) => {
        if (res.success) {
          this.patientForm.patchValue(res.data);
        }
      }
    });
  }
  
  savePatient(): void {
    if (this.patientForm.invalid) return;
    
    this.isSaving = true;
    const request = this.isEdit 
      ? this.apiService.updatePatient(this.patientId!, this.patientForm.value)
      : this.apiService.createPatient(this.patientForm.value);
    
    request.subscribe({
      next: () => {
        this.notificationService.showSuccess(this.isEdit ? 'Paciente actualizado' : 'Paciente creado');
        this.router.navigate(['/doctor/patients']);
        this.isSaving = false;
      },
      error: () => {
        this.isSaving = false;
        this.notificationService.showError('Error al guardar paciente');
      }
    });
  }
  
  cancel(): void {
    this.router.navigate(['/doctor/patients']);
  }
}