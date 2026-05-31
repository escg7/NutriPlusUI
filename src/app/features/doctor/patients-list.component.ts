// src/app/features/doctor/patients-list.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { NotificationService } from '../../core/services/notification.service';

interface Patient {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  birthDate: string;
  age: number;
  sex: 'male' | 'female';
  lastVisit: string;
  nextAppointment: string;
  status: 'active' | 'inactive';
  avatar?: string;
  compliance: number;
  lastWeight: number;
  lastBmi: number;
}

@Component({
  selector: 'app-patients-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="max-w-6xl mx-auto space-y-6">
      <!-- Header -->
      <div class="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-6 text-white">
        <div class="flex justify-between items-center">
          <div>
            <h1 class="text-2xl font-bold">📋 Mis Pacientes</h1>
            <p class="text-primary-100 mt-1">Gestiona la información clínica de tus pacientes</p>
          </div>
          <button routerLink="/doctor/patients/new" class="bg-white/20 px-4 py-2 rounded-lg hover:bg-white/30 transition">
            + Nuevo Paciente
          </button>
        </div>
      </div>

      <!-- Search and Filters -->
      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4">
        <div class="flex flex-wrap gap-4">
          <div class="flex-1">
            <div class="relative">
              <svg class="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
              </svg>
              <input type="text" [(ngModel)]="searchTerm" (input)="filterPatients()" 
                     placeholder="Buscar por nombre, email o teléfono..." 
                     class="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500">
            </div>
          </div>
          <select [(ngModel)]="statusFilter" (change)="filterPatients()" class="px-4 py-2 border rounded-lg">
            <option value="all">Todos</option>
            <option value="active">Activos</option>
            <option value="inactive">Inactivos</option>
          </select>
        </div>
      </div>

      <!-- Patients Grid -->
      <div *ngIf="isLoading" class="text-center py-12">
        <div class="spinner mx-auto"></div>
        <p class="text-gray-500 mt-2">Cargando pacientes...</p>
      </div>

      <div *ngIf="!isLoading && filteredPatients.length === 0" class="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-12 text-center">
        <div class="text-6xl mb-4">👥</div>
        <h3 class="text-lg font-medium text-gray-800 dark:text-white">No hay pacientes</h3>
        <p class="text-gray-500 mt-1">Comienza agregando tu primer paciente</p>
        <button routerLink="/doctor/patients/new" class="btn-primary mt-4">+ Nuevo Paciente</button>
      </div>

      <div *ngIf="!isLoading && filteredPatients.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div *ngFor="let patient of filteredPatients" class="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden hover:shadow-lg transition-all group">
          <div class="relative h-32 bg-gradient-to-r from-primary-500 to-primary-700">
            <div class="absolute -bottom-8 left-4">
              <div class="w-16 h-16 rounded-full bg-white dark:bg-gray-700 flex items-center justify-center shadow-lg">
                <span class="text-3xl">{{ patient.sex === 'male' ? '👨' : '👩' }}</span>
              </div>
            </div>
            <div class="absolute top-2 right-2">
              <span class="px-2 py-1 text-xs rounded-full" [class.bg-green-500]="patient.status === 'active'" [class.bg-gray-500]="patient.status !== 'active'">
                {{ patient.status === 'active' ? 'Activo' : 'Inactivo' }}
              </span>
            </div>
          </div>
          
          <div class="pt-10 p-4">
            <div class="flex justify-between items-start">
              <div>
                <h3 class="font-semibold text-lg">{{ patient.fullName }}</h3>
                <p class="text-sm text-gray-500">{{ patient.email }}</p>
                <p class="text-xs text-gray-400 mt-1">{{ patient.age }} años • {{ patient.sex === 'male' ? 'Masculino' : 'Femenino' }}</p>
              </div>
              <div class="text-right">
                <p class="text-2xl font-bold text-primary-600">{{ patient.compliance }}%</p>
                <p class="text-xs text-gray-500">Cumplimiento</p>
              </div>
            </div>
            
            <div class="mt-4 grid grid-cols-2 gap-2 text-sm">
              <div class="flex items-center gap-1">
                <span class="text-gray-400">📞</span>
                <span>{{ patient.phone || 'No registrado' }}</span>
              </div>
              <div class="flex items-center gap-1">
                <span class="text-gray-400">⚖️</span>
                <span>{{ patient.lastWeight }} kg</span>
              </div>
              <div class="flex items-center gap-1">
                <span class="text-gray-400">📅</span>
                <span>IMC: {{ patient.lastBmi }}</span>
              </div>
              <div class="flex items-center gap-1">
                <span class="text-gray-400">🩺</span>
                <span>Última visita: {{ patient.lastVisit | date:'dd/MM/yyyy' }}</span>
              </div>
            </div>
            
            <div class="mt-4 flex gap-2">
              <a [routerLink]="['/doctor/patients', patient.id]" 
                class="flex-1 text-center bg-primary-500 text-white py-2 rounded-lg hover:bg-primary-600 transition">
                Ver Perfil
              </a>
              <button (click)="sendMessage(patient.id)" 
                      class="px-3 py-2 border rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                💬
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class PatientsListComponent implements OnInit {
  private apiService = inject(ApiService);
  private notificationService = inject(NotificationService);
  
  patients: Patient[] = [];
  filteredPatients: Patient[] = [];
  searchTerm = '';
  statusFilter = 'all';
  isLoading = true;
  
  ngOnInit(): void {
    this.loadPatients();
  }
  
  loadPatients(): void {
    // Datos de prueba completos
    this.patients = [
      {
        id: 'P-001',
        fullName: 'María González López',
        email: 'maria.gonzalez@email.com',
        phone: '+34 612 345 678',
        birthDate: '1992-05-15',
        age: 32,
        sex: 'female',
        lastVisit: '2026-05-15',
        nextAppointment: '2026-06-15',
        status: 'active',
        compliance: 85,
        lastWeight: 68.5,
        lastBmi: 23.7
      },
      {
        id: 'P-002',
        fullName: 'Carlos Rodríguez Méndez',
        email: 'carlos.rodriguez@email.com',
        phone: '+34 623 456 789',
        birthDate: '1985-08-22',
        age: 40,
        sex: 'male',
        lastVisit: '2026-05-10',
        nextAppointment: '2026-06-10',
        status: 'active',
        compliance: 72,
        lastWeight: 85.3,
        lastBmi: 27.8
      },
      {
        id: 'P-003',
        fullName: 'Ana Martínez Ruiz',
        email: 'ana.martinez@email.com',
        phone: '+34 634 567 890',
        birthDate: '1998-11-30',
        age: 27,
        sex: 'female',
        lastVisit: '2026-05-05',
        nextAppointment: '2026-06-05',
        status: 'active',
        compliance: 92,
        lastWeight: 58.2,
        lastBmi: 21.5
      },
      {
        id: 'P-004',
        fullName: 'Javier Sánchez Pérez',
        email: 'javier.sanchez@email.com',
        phone: '+34 645 678 901',
        birthDate: '1975-03-12',
        age: 51,
        sex: 'male',
        lastVisit: '2026-04-28',
        nextAppointment: '2026-05-28',
        status: 'inactive',
        compliance: 45,
        lastWeight: 92.1,
        lastBmi: 31.2
      },
      {
        id: 'P-005',
        fullName: 'Laura Fernández Castro',
        email: 'laura.fernandez@email.com',
        phone: '+34 656 789 012',
        birthDate: '1995-07-18',
        age: 30,
        sex: 'female',
        lastVisit: '2026-05-20',
        nextAppointment: '2026-06-20',
        status: 'active',
        compliance: 88,
        lastWeight: 62.5,
        lastBmi: 22.1
      },
      {
        id: 'P-006',
        fullName: 'Miguel Ángel Díaz',
        email: 'miguel.diaz@email.com',
        phone: '+34 667 890 123',
        birthDate: '1988-09-25',
        age: 37,
        sex: 'male',
        lastVisit: '2026-05-12',
        nextAppointment: '2026-06-12',
        status: 'active',
        compliance: 76,
        lastWeight: 78.9,
        lastBmi: 26.3
      }
    ];
    
    this.filteredPatients = [...this.patients];
    this.isLoading = false;
    
    // Intentar cargar desde API real (opcional)
    this.apiService.getMyPatients().subscribe({
      next: (res) => {
        if (res.success && res.data && res.data.length > 0) {
          this.patients = res.data;
          this.filteredPatients = [...this.patients];
        }
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }
  
  filterPatients(): void {
    this.filteredPatients = this.patients.filter(patient => {
      const matchesSearch = this.searchTerm === '' || 
        patient.fullName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        patient.email.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        (patient.phone && patient.phone.includes(this.searchTerm));
      
      const matchesStatus = this.statusFilter === 'all' || patient.status === this.statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }
  
  sendMessage(patientId: string): void {
    window.location.href = `/chat/${patientId}`;
  }
}



// import { Component, OnInit, inject } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { RouterLink } from '@angular/router';
// import { ApiService } from '../../core/services/api.service';

// @Component({
//   selector: 'app-patients-list',
//   standalone: true,
//   imports: [CommonModule, RouterLink],
//   template: `
//     <div class="bg-white rounded-xl shadow-sm p-6">
//       <h2 class="text-xl font-bold text-gray-800 mb-4">📋 Mis Pacientes</h2>
      
//       <div *ngIf="isLoading" class="text-center py-8">
//         <div class="spinner mx-auto"></div>
//         <p class="text-gray-500 mt-2">Cargando pacientes...</p>
//       </div>
      
//       <div *ngIf="!isLoading && patients.length === 0" class="text-center py-8 text-gray-400">
//         <p>No tienes pacientes asignados</p>
//       </div>
      
//       <div class="space-y-3">
//         <div *ngFor="let patient of patients" class="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
//           <div>
//             <p class="font-medium">{{ patient.fullName }}</p>
//             <p class="text-sm text-gray-500">{{ patient.email }}</p>
//           </div>
//           <a [routerLink]="['/doctor/patients', patient.id]" class="text-primary-600 hover:underline">Ver detalles →</a>
//         </div>
//       </div>
//     </div>
//   `
// })
// export class PatientsListComponent implements OnInit {
//   private apiService = inject(ApiService);
  
//   patients: any[] = [];
//   isLoading = true;
  
//   ngOnInit(): void {
//     this.apiService.getMyPatients().subscribe({
//       next: (res) => {
//         if (res.success) this.patients = res.data || [];
//         this.isLoading = false;
//       },
//       error: () => this.isLoading = false
//     });
//   }
// }