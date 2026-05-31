// // src/app/features/doctor/doctor-dashboard.component.ts
// import { Component, OnInit, inject } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { RouterLink } from '@angular/router';
// import { Chart, registerables } from 'chart.js';
// import { ApiService } from '../../core/services/api.service';
// import { AuthService } from '../../core/services/auth.service';
// import { NotificationService } from '../../core/services/notification.service';

// Chart.register(...registerables);

// @Component({
//   selector: 'app-doctor-dashboard',
//   standalone: true,
//   imports: [CommonModule, RouterLink],
//   template: `
//     <div class="space-y-6">
//       <div class="flex justify-between items-center">
//         <h1 class="text-2xl font-bold text-gray-800">👨‍⚕️ Panel del Nutricionista</h1>
//         <div class="text-sm text-gray-500">{{ today | date:'EEEE, d MMMM' }}</div>
//       </div>
      
//       <!-- Stats Cards -->
//       <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
//         <div class="card p-4">
//           <div class="flex items-center justify-between">
//             <div>
//               <p class="text-gray-500 text-sm">Total Pacientes</p>
//               <p class="text-2xl font-bold text-primary-600">{{ patients.length }}</p>
//             </div>
//             <div class="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
//               <span class="text-2xl">👥</span>
//             </div>
//           </div>
//         </div>
        
//         <div class="card p-4">
//           <div class="flex items-center justify-between">
//             <div>
//               <p class="text-gray-500 text-sm">Pacientes Activos</p>
//               <p class="text-2xl font-bold text-green-600">{{ activePatients }}</p>
//             </div>
//             <div class="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
//               <span class="text-2xl">✅</span>
//             </div>
//           </div>
//         </div>
        
//         <div class="card p-4">
//           <div class="flex items-center justify-between">
//             <div>
//               <p class="text-gray-500 text-sm">Cumplimiento Promedio</p>
//               <p class="text-2xl font-bold text-blue-600">{{ avgCompliance }}%</p>
//             </div>
//             <div class="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
//               <span class="text-2xl">📊</span>
//             </div>
//           </div>
//         </div>
        
//         <div class="card p-4">
//           <div class="flex items-center justify-between">
//             <div>
//               <p class="text-gray-500 text-sm">Prescripciones Activas</p>
//               <p class="text-2xl font-bold text-orange-600">{{ activePrescriptions }}</p>
//             </div>
//             <div class="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
//               <span class="text-2xl">📋</span>
//             </div>
//           </div>
//         </div>
//       </div>
      
//       <!-- Patients List -->
//       <div class="card">
//         <div class="p-4 border-b">
//           <h3 class="font-semibold text-gray-800">📋 Mis Pacientes</h3>
//         </div>
//         <div class="overflow-x-auto">
//           <table class="w-full">
//             <thead class="bg-gray-50">
//               <tr><th class="px-4 py-3 text-left text-sm font-medium text-gray-600">Paciente</th>
//               <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">Última Visita</th>
//               <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">Cumplimiento</th>
//               <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">Acciones</th>
//               </tr>
//             </thead>
//             <tbody class="divide-y divide-gray-200">
//               <tr *ngFor="let patient of patients">
//                 <td class="px-4 py-3">
//                   <div class="flex items-center space-x-3">
//                     <img [src]="patient.profileImage || 'assets/default-avatar.png'" class="w-8 h-8 rounded-full object-cover">
//                     <div>
//                       <p class="font-medium">{{ patient.fullName }}</p>
//                       <p class="text-xs text-gray-500">{{ patient.email }}</p>
//                     </div>
//                   </div>
//                 </td>
//                 <td class="px-4 py-3 text-sm">{{ getLastVisitDate(patient) }}</td>
//                 <td class="px-4 py-3">
//                   <div class="flex items-center space-x-2">
//                     <div class="w-20 bg-gray-200 rounded-full h-2">
//                       <div class="bg-primary-500 rounded-full h-2" [style.width.%]="patient.compliance || 0"></div>
//                     </div>
//                     <span class="text-sm">{{ patient.compliance || 0 }}%</span>
//                   </div>
//                 </td>
//                 <td class="px-4 py-3">
//                   <div class="flex space-x-2">
//                     <a [routerLink]="['/doctor/patients', patient.id]" class="text-primary-600 hover:underline text-sm">Ver Detalle</a>
//                     <button (click)="sendMessage(patient.id)" class="text-blue-600 hover:underline text-sm">Mensaje</button>
//                   </div>
//                 </td>
//               </tr>
//               <tr *ngIf="patients.length === 0">
//                 <td colspan="4" class="px-4 py-8 text-center text-gray-400">No tienes pacientes asignados</td>
//               </tr>
//             </tbody>
//           </table>
//         </div>
//       </div>
      
//       <!-- Compliance Chart -->
//       <div class="card p-4">
//         <h3 class="font-semibold text-gray-800 mb-4">📈 Evolución de Cumplimiento</h3>
//         <canvas #complianceChart></canvas>
//       </div>
//     </div>
//   `
// })
// export class DoctorDashboardComponent implements OnInit {
//   private apiService = inject(ApiService);
//   private authService = inject(AuthService);
//   private notificationService = inject(NotificationService);
  
//   today = new Date();
//   patients: any[] = [];
//   activePatients = 0;
//   avgCompliance = 0;
//   activePrescriptions = 0;
  
//   private complianceChart: Chart | null = null;
  
//   ngOnInit(): void {
//     this.loadPatients();
//   }
  
//   getLastVisitDate(patient: any): string {
//     if (!patient.lastVisit) return '—';
//     return new Date(patient.lastVisit).toLocaleDateString('es-ES');
//   }
  
//   loadPatients(): void {
//     this.apiService.getMyPatients().subscribe({
//       next: (res) => {
//         if (res.success) {
//           this.patients = res.data || [];
//           this.activePatients = this.patients.filter(p => p.compliance > 50).length;
//           this.avgCompliance = Math.round(this.patients.reduce((sum, p) => sum + (p.compliance || 0), 0) / (this.patients.length || 1));
//           this.activePrescriptions = this.patients.filter(p => p.activePrescription).length;
//         }
//       },
//       error: (err) => this.notificationService.showError('Error al cargar pacientes')
//     });
//   }
  
//   sendMessage(patientId: string): void {
//     window.location.href = `/chat/${patientId}`;
//   }
// }


// src/app/features/doctor/doctor-dashboard.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';

Chart.register(...registerables);

@Component({
  selector: 'app-doctor-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="space-y-6 animate-fade-in">
      <div class="flex justify-between items-center">
        <h1 class="text-2xl font-bold text-gray-800">👨‍⚕️ Panel del Nutricionista</h1>
        <div class="text-sm text-gray-500">{{ today | date:'EEEE, d MMMM' }}</div>
      </div>
      
      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="card p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500 text-sm">Total Pacientes</p>
              <p class="text-2xl font-bold text-primary-600">{{ patients.length }}</p>
            </div>
            <div class="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
              <span class="text-2xl">👥</span>
            </div>
          </div>
        </div>
        
        <div class="card p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500 text-sm">Pacientes Activos</p>
              <p class="text-2xl font-bold text-green-600">{{ activePatients }}</p>
            </div>
            <div class="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <span class="text-2xl">✅</span>
            </div>
          </div>
        </div>
        
        <div class="card p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500 text-sm">Cumplimiento Promedio</p>
              <p class="text-2xl font-bold text-blue-600">{{ avgCompliance }}%</p>
            </div>
            <div class="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <span class="text-2xl">📊</span>
            </div>
          </div>
        </div>
        
        <div class="card p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500 text-sm">Prescripciones Activas</p>
              <p class="text-2xl font-bold text-orange-600">{{ activePrescriptions }}</p>
            </div>
            <div class="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
              <span class="text-2xl">📋</span>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Patients List -->
      <div class="card">
        <div class="p-4 border-b">
          <h3 class="font-semibold text-gray-800">📋 Mis Pacientes</h3>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gray-50">
              <tr><th class="px-4 py-3 text-left text-sm font-medium text-gray-600">Paciente</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">Última Visita</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">Cumplimiento</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">Acciones</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
              <tr *ngFor="let patient of patients">
                <td class="px-4 py-3">
                  <div class="flex items-center space-x-3">
                    <img [src]="patient.profileImage || 'assets/default-avatar.png'" class="w-8 h-8 rounded-full object-cover">
                    <div>
                      <p class="font-medium">{{ patient.fullName }}</p>
                      <p class="text-xs text-gray-500">{{ patient.email }}</p>
                    </div>
                  </div>
                </td>
                <td class="px-4 py-3 text-sm">{{ patient.lastVisit | date:'dd/MM/yyyy' || '—' }}</td>
                <td class="px-4 py-3">
                  <div class="flex items-center space-x-2">
                    <div class="w-20 bg-gray-200 rounded-full h-2">
                      <div class="bg-primary-500 rounded-full h-2" [style.width.%]="patient.compliance || 0"></div>
                    </div>
                    <span class="text-sm">{{ patient.compliance || 0 }}%</span>
                  </div>
                </td>
                <td class="px-4 py-3">
                  <div class="flex space-x-2">
                    <a [routerLink]="['/doctor/patients', patient.id]" class="text-primary-600 hover:underline text-sm">Ver Detalle</a>
                    <button (click)="sendMessage(patient.id)" class="text-blue-600 hover:underline text-sm">Mensaje</button>
                  </div>
                </td>
              </tr>
              <tr *ngIf="patients.length === 0">
                <td colspan="4" class="px-4 py-8 text-center text-gray-400">No tienes pacientes asignados</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      
      <!-- Compliance Chart -->
      <div class="card p-4">
        <h3 class="font-semibold text-gray-800 mb-4">📈 Evolución de Cumplimiento</h3>
        <canvas #complianceChart></canvas>
      </div>
    </div>
  `
})
export class DoctorDashboardComponent implements OnInit {
  private apiService = inject(ApiService);
  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);
  
  today = new Date();
  patients: any[] = [];
  activePatients = 0;
  avgCompliance = 0;
  activePrescriptions = 0;
  
  private complianceChart: Chart | null = null;
  
  ngOnInit(): void {
    debugger
    this.loadPatients();
  }
  
  loadPatients(): void {
    this.apiService.getMyPatients().subscribe({
      next: (res) => {
        if (res.success) {
          debugger
          this.patients = res.data;
          this.activePatients = this.patients.filter(p => p.compliance > 50).length;
          this.avgCompliance = Math.round(this.patients.reduce((sum, p) => sum + (p.compliance || 0), 0) / (this.patients.length || 1));
          this.activePrescriptions = this.patients.filter(p => p.activePrescription).length;
          this.initComplianceChart();
        }
      },
      error: (err) => this.notificationService.showError('Error al cargar pacientes')
    });
  }
  
  private initComplianceChart(): void {
    debugger
    const canvas = document.getElementById('complianceChart') as HTMLCanvasElement;
    if (!canvas) return;
    
    const labels = this.patients.slice(0, 10).map(p => p.fullName?.split(' ')[0] || '');
    const data = this.patients.slice(0, 10).map(p => p.compliance || 0);
    
    if (this.complianceChart) this.complianceChart.destroy();
    
    this.complianceChart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Cumplimiento (%)',
          data: data,
          backgroundColor: '#4caf50',
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        scales: { y: { min: 0, max: 100, title: { display: true, text: 'Cumplimiento (%)' } } },
        plugins: { legend: { position: 'top' } }
      }
    });
  }
  
  sendMessage(patientId: string): void {
    // Navegar al chat con el paciente
    window.location.href = `/chat/${patientId}`;
  }
}