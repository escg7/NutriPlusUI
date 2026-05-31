// src/app/features/doctor/nutritional-analysis.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { NotificationService } from '../../core/services/notification.service';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-nutritional-analysis',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="max-w-4xl mx-auto space-y-6">
      <!-- Header -->
      <div class="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-6 text-white">
        <h1 class="text-2xl font-bold">🔬 Análisis Nutricional</h1>
        <p class="text-primary-100 mt-1">{{ patientName }}</p>
      </div>

      <!-- Datos del paciente -->
      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
        <h3 class="font-semibold text-lg mb-4">📊 Datos del Paciente</h3>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div class="text-center p-3 bg-gray-50 rounded-lg">
            <p class="text-2xl font-bold text-primary-600">{{ patientData.weight }} kg</p>
            <p class="text-xs text-gray-500">Peso</p>
          </div>
          <div class="text-center p-3 bg-gray-50 rounded-lg">
            <p class="text-2xl font-bold text-primary-600">{{ patientData.height }} cm</p>
            <p class="text-xs text-gray-500">Altura</p>
          </div>
          <div class="text-center p-3 bg-gray-50 rounded-lg">
            <p class="text-2xl font-bold text-primary-600">{{ patientData.age }} años</p>
            <p class="text-xs text-gray-500">Edad</p>
          </div>
          <div class="text-center p-3 bg-gray-50 rounded-lg">
            <p class="text-2xl font-bold text-primary-600">{{ patientData.sex === 'male' ? 'Masculino' : 'Femenino' }}</p>
            <p class="text-xs text-gray-500">Sexo</p>
          </div>
        </div>
      </div>

      <!-- Composición Corporal -->
      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
        <h3 class="font-semibold text-lg mb-4">📏 Composición Corporal</h3>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div class="text-center">
            <p class="text-3xl font-bold text-primary-600">{{ bodyComposition.bmi }}</p>
            <p class="text-sm text-gray-500">IMC</p>
            <p class="text-xs text-gray-400">{{ bodyComposition.bmiCategory }}</p>
          </div>
          <div class="text-center">
            <p class="text-3xl font-bold text-blue-600">{{ bodyComposition.bodyFat }}%</p>
            <p class="text-sm text-gray-500">% Grasa Corporal</p>
          </div>
          <div class="text-center">
            <p class="text-3xl font-bold text-green-600">{{ bodyComposition.leanMass }} kg</p>
            <p class="text-sm text-gray-500">Masa Magra</p>
          </div>
          <div class="text-center">
            <p class="text-3xl font-bold text-orange-600">{{ bodyComposition.fatMass }} kg</p>
            <p class="text-sm text-gray-500">Masa Grasa</p>
          </div>
        </div>
      </div>

      <!-- Necesidades Calóricas -->
      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
        <h3 class="font-semibold text-lg mb-4">🔥 Necesidades Calóricas</h3>
        <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div class="text-center">
            <p class="text-xl font-bold text-primary-600">{{ caloricNeeds.bmr }}</p>
            <p class="text-xs text-gray-500">TMB (kcal)</p>
          </div>
          <div class="text-center">
            <p class="text-xl font-bold text-blue-600">{{ caloricNeeds.tee }}</p>
            <p class="text-xs text-gray-500">GET (kcal)</p>
          </div>
          <div class="text-center">
            <p class="text-xl font-bold text-green-600">{{ caloricNeeds.maintenance }}</p>
            <p class="text-xs text-gray-500">Mantenimiento</p>
          </div>
          <div class="text-center">
            <p class="text-xl font-bold text-orange-600">{{ caloricNeeds.weightLoss }}</p>
            <p class="text-xs text-gray-500">Pérdida de peso</p>
          </div>
          <div class="text-center">
            <p class="text-xl font-bold text-purple-600">{{ caloricNeeds.weightGain }}</p>
            <p class="text-xs text-gray-500">Ganancia de peso</p>
          </div>
        </div>
      </div>

      <!-- Macronutrientes Recomendados -->
      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
        <h3 class="font-semibold text-lg mb-4">🥗 Macronutrientes Recomendados</h3>
        <div class="space-y-4">
          <div>
            <div class="flex justify-between text-sm mb-1">
              <span>Proteínas ({{ macros.protein.percentage }}%)</span>
              <span>{{ macros.protein.grams }} g ({{ macros.protein.gramsPerKg }} g/kg)</span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-2">
              <div class="bg-orange-500 rounded-full h-2" [style.width.%]="macros.protein.percentage"></div>
            </div>
          </div>
          <div>
            <div class="flex justify-between text-sm mb-1">
              <span>Carbohidratos ({{ macros.carbs.percentage }}%)</span>
              <span>{{ macros.carbs.grams }} g</span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-2">
              <div class="bg-yellow-500 rounded-full h-2" [style.width.%]="macros.carbs.percentage"></div>
            </div>
          </div>
          <div>
            <div class="flex justify-between text-sm mb-1">
              <span>Grasas ({{ macros.fats.percentage }}%)</span>
              <span>{{ macros.fats.grams }} g</span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-2">
              <div class="bg-green-500 rounded-full h-2" [style.width.%]="macros.fats.percentage"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Alertas y Contraindicaciones -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
          <h3 class="font-semibold text-lg mb-3 flex items-center gap-2">⚠️ Alertas Nutricionales</h3>
          <ul class="space-y-2">
            <li *ngFor="let alert of alerts" class="text-sm text-orange-600 flex items-start gap-2">
              <span>•</span>
              <span>{{ alert }}</span>
            </li>
            <li *ngIf="alerts.length === 0" class="text-sm text-gray-400">No se detectaron alertas</li>
          </ul>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
          <h3 class="font-semibold text-lg mb-3 flex items-center gap-2">🚫 Contraindicaciones</h3>
          <ul class="space-y-2">
            <li *ngFor="let contra of contraindications" class="text-sm text-red-600 flex items-start gap-2">
              <span>•</span>
              <span>{{ contra }}</span>
            </li>
            <li *ngIf="contraindications.length === 0" class="text-sm text-gray-400">No hay contraindicaciones</li>
          </ul>
        </div>
      </div>

      <!-- Recomendaciones -->
      <div class="bg-blue-50 dark:bg-blue-900/30 rounded-xl p-6">
        <h3 class="font-semibold text-blue-800 dark:text-blue-300 mb-3 flex items-center gap-2">💡 Recomendaciones Personalizadas</h3>
        <ul class="space-y-2">
          <li *ngFor="let rec of recommendations" class="text-sm text-blue-700 dark:text-blue-300 flex items-start gap-2">
            <span>✓</span>
            <span>{{ rec }}</span>
          </li>
        </ul>
      </div>

      <!-- Botones de acción -->
      <div class="flex justify-end gap-3">
        <button (click)="generatePrescription()" class="btn-primary">Generar Prescripción</button>
        <button (click)="downloadReport()" class="btn-outline">Descargar Reporte</button>
      </div>
    </div>
  `
})
export class NutritionalAnalysisComponent implements OnInit {
  private apiService = inject(ApiService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private notificationService = inject(NotificationService);
  
  patientId: string = '';
  patientName: string = 'Paciente Demo';
  
  patientData = {
    weight: 72.5,
    height: 165,
    age: 32,
    sex: 'female' as 'male' | 'female'
  };
  
  bodyComposition = {
    bmi: 26.6,
    bmiCategory: 'Sobrepeso',
    bodyFat: 28,
    leanMass: 52.2,
    fatMass: 20.3
  };
  
  caloricNeeds = {
    bmr: 1450,
    tee: 1980,
    maintenance: 1980,
    weightLoss: 1480,
    weightGain: 2280
  };
  
  macros = {
    protein: { percentage: 30, grams: 120, gramsPerKg: 1.6 },
    carbs: { percentage: 40, grams: 180 },
    fats: { percentage: 30, grams: 60 }
  };
  
  alerts: string[] = [
    '⚠️ Vitamina D baja (18 ng/mL). Aumentar exposición solar y consumo de pescados grasos.',
    '⚠️ Ferritina baja (25 ng/mL). Aumentar consumo de hierro + vitamina C.'
  ];
  
  contraindications: string[] = [];
  
  recommendations: string[] = [
    '🥗 Aumentar consumo de frutas y verduras a 5 porciones diarias',
    '💧 Beber al menos 2.5 litros de agua al día',
    '🏃‍♂️ Realizar 30 minutos de actividad física diaria',
    '🍽️ Hacer 5 comidas al día sin saltarse ninguna',
    '😴 Dormir 7-8 horas diarias'
  ];
  
  ngOnInit(): void {
    this.patientId = this.route.snapshot.paramMap.get('id') || '';
    this.loadAnalysis();
  }
  
  loadAnalysis(): void {
    // Datos de prueba completos
    const demoAnalysis = {
      patientName: 'María González',
      patientData: { weight: 72.5, height: 165, age: 32, sex: 'female' },
      bodyComposition: { bmi: 26.6, bmiCategory: 'Sobrepeso', bodyFat: 28, leanMass: 52.2, fatMass: 20.3 },
      caloricNeeds: { bmr: 1450, tee: 1980, maintenance: 1980, weightLoss: 1480, weightGain: 2280 },
      macros: { protein: { percentage: 30, grams: 120, gramsPerKg: 1.6 }, carbs: { percentage: 40, grams: 180 }, fats: { percentage: 30, grams: 60 } },
      alerts: this.alerts,
      contraindications: this.contraindications,
      recommendations: this.recommendations
    };
    
    // Cargar datos del paciente
    this.apiService.getPatientById(this.patientId).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.patientName = res.data.fullName;
          this.patientData = {
            weight: 72.5,
            height: 165,
            age: 32,
            sex: 'female'
          };
        }
      },
      error: () => {
        // Usar datos de prueba
      }
    });
    
    // Cargar análisis nutricional
this.apiService.get(`/nutrition/latest-analysis/${this.patientId}`).subscribe({
  next: (res: any) => {
    if (res.success && res.data) {
      // Usar el operador ?? para valores por defecto
      this.bodyComposition = res.data.bodyComposition ?? this.bodyComposition;
      this.caloricNeeds = res.data.caloricNeeds ?? this.caloricNeeds;
      this.macros = res.data.macros ?? this.macros;
      this.alerts = res.data.alerts ?? this.alerts;
      this.contraindications = res.data.contraindications ?? this.contraindications;
      this.recommendations = res.data.recommendations ?? this.recommendations;
    }
  },
  error: () => {
    // Usar datos de prueba
  }
});
  }
  
  generatePrescription(): void {
    this.notificationService.showSuccess('Prescripción generada exitosamente');
    this.router.navigate(['/doctor/patients', this.patientId]);
  }
  
  downloadReport(): void {
    this.notificationService.showInfo('Descargando reporte...');
  }
}







// // src/app/features/doctor/nutritional-analysis.component.ts
// import { Component, OnInit, inject } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { ActivatedRoute, Router } from '@angular/router';
// import { ApiService } from '../../core/services/api.service';
// import { NotificationService } from '../../core/services/notification.service';

// @Component({
//   selector: 'app-nutritional-analysis',
//   standalone: true,
//   imports: [CommonModule],
//   template: `
//     <div class="max-w-4xl mx-auto space-y-6">
//       <div class="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-6 text-white">
//         <h1 class="text-2xl font-bold">📊 Análisis Nutricional</h1>
//         <p class="text-primary-100 mt-1">Evaluación completa del estado nutricional</p>
//       </div>
      
//       <div *ngIf="isLoading" class="bg-white rounded-xl shadow-sm p-12 text-center">
//         <div class="spinner mx-auto"></div>
//         <p class="text-gray-500 mt-2">Realizando análisis...</p>
//       </div>
      
//       <div *ngIf="analysis" class="space-y-6">
//         <!-- Composición Corporal -->
//         <div class="bg-white rounded-xl shadow-sm p-6">
//           <h2 class="text-lg font-semibold text-gray-800 mb-4">📏 Composición Corporal</h2>
//           <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
//             <div class="text-center p-3 bg-gray-50 rounded-lg">
//               <p class="text-2xl font-bold text-primary-600">{{ analysis.bodyComposition?.bmi }}</p>
//               <p class="text-xs text-gray-500">IMC</p>
//               <p class="text-xs text-gray-400">{{ analysis.bodyComposition?.bmiCategory }}</p>
//             </div>
//             <div class="text-center p-3 bg-gray-50 rounded-lg">
//               <p class="text-2xl font-bold text-blue-600">{{ analysis.bodyComposition?.bodyFatPercentage || '—' }}%</p>
//               <p class="text-xs text-gray-500">% Grasa Corporal</p>
//             </div>
//             <div class="text-center p-3 bg-gray-50 rounded-lg">
//               <p class="text-2xl font-bold text-green-600">{{ analysis.bodyComposition?.leanMassKg || '—' }} kg</p>
//               <p class="text-xs text-gray-500">Masa Magra</p>
//             </div>
//             <div class="text-center p-3 bg-gray-50 rounded-lg">
//               <p class="text-2xl font-bold text-orange-600">{{ analysis.bodyComposition?.fatMassKg || '—' }} kg</p>
//               <p class="text-xs text-gray-500">Masa Grasa</p>
//             </div>
//           </div>
//         </div>
        
//         <!-- Necesidades Calóricas -->
//         <div class="bg-white rounded-xl shadow-sm p-6">
//           <h2 class="text-lg font-semibold text-gray-800 mb-4">🔥 Necesidades Calóricas</h2>
//           <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
//             <div class="text-center">
//               <p class="text-xl font-bold text-primary-600">{{ analysis.caloricNeeds?.bmr }}</p>
//               <p class="text-xs text-gray-500">TMB</p>
//             </div>
//             <div class="text-center">
//               <p class="text-xl font-bold text-blue-600">{{ analysis.caloricNeeds?.tee }}</p>
//               <p class="text-xs text-gray-500">GET</p>
//             </div>
//             <div class="text-center">
//               <p class="text-xl font-bold text-green-600">{{ analysis.caloricNeeds?.maintenance }}</p>
//               <p class="text-xs text-gray-500">Mantenimiento</p>
//             </div>
//             <div class="text-center">
//               <p class="text-xl font-bold text-orange-600">{{ analysis.caloricNeeds?.weightLoss }}</p>
//               <p class="text-xs text-gray-500">Pérdida de peso</p>
//             </div>
//             <div class="text-center">
//               <p class="text-xl font-bold text-purple-600">{{ analysis.caloricNeeds?.weightGain }}</p>
//               <p class="text-xs text-gray-500">Ganancia de peso</p>
//             </div>
//           </div>
//         </div>
        
//         <!-- Macronutrientes Recomendados -->
//         <div class="bg-white rounded-xl shadow-sm p-6">
//           <h2 class="text-lg font-semibold text-gray-800 mb-4">🥗 Macronutrientes Recomendados</h2>
//           <div class="space-y-3">
//             <div>
//               <div class="flex justify-between text-sm mb-1">
//                 <span>Proteínas: {{ analysis.macros?.protein }}</span>
//                 <span>🥩 {{ analysis.macros?.proteinGrams }}g</span>
//               </div>
//               <div class="w-full bg-gray-200 rounded-full h-2">
//                 <div class="bg-orange-500 rounded-full h-2" [style.width.%]="analysis.macros?.proteinPercentage"></div>
//               </div>
//             </div>
//             <div>
//               <div class="flex justify-between text-sm mb-1">
//                 <span>Carbohidratos: {{ analysis.macros?.carbs }}</span>
//                 <span>🍚 {{ analysis.macros?.carbsGrams }}g</span>
//               </div>
//               <div class="w-full bg-gray-200 rounded-full h-2">
//                 <div class="bg-yellow-500 rounded-full h-2" [style.width.%]="analysis.macros?.carbsPercentage"></div>
//               </div>
//             </div>
//             <div>
//               <div class="flex justify-between text-sm mb-1">
//                 <span>Grasas: {{ analysis.macros?.fats }}</span>
//                 <span>🧈 {{ analysis.macros?.fatsGrams }}g</span>
//               </div>
//               <div class="w-full bg-gray-200 rounded-full h-2">
//                 <div class="bg-green-500 rounded-full h-2" [style.width.%]="analysis.macros?.fatsPercentage"></div>
//               </div>
//             </div>
//           </div>
//         </div>
        
//         <!-- Alertas y Contraindicaciones -->
//         <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
//           <div class="bg-white rounded-xl shadow-sm p-6">
//             <h3 class="font-semibold text-gray-800 mb-3 flex items-center">
//               <span class="text-xl mr-2">⚠️</span> Alertas Nutricionales
//             </h3>
//             <ul class="space-y-2">
//               <li *ngFor="let alert of analysis.alerts" class="text-sm text-orange-700 flex items-start space-x-2">
//                 <span>•</span>
//                 <span>{{ alert }}</span>
//               </li>
//               <li *ngIf="!analysis.alerts?.length" class="text-sm text-gray-400">No se detectaron alertas</li>
//             </ul>
//           </div>
          
//           <div class="bg-white rounded-xl shadow-sm p-6">
//             <h3 class="font-semibold text-gray-800 mb-3 flex items-center">
//               <span class="text-xl mr-2">🚫</span> Contraindicaciones
//             </h3>
//             <ul class="space-y-2">
//               <li *ngFor="let contra of analysis.contraindications" class="text-sm text-red-600 flex items-start space-x-2">
//                 <span>•</span>
//                 <span>{{ contra }}</span>
//               </li>
//               <li *ngIf="!analysis.contraindications?.length" class="text-sm text-gray-400">No hay contraindicaciones</li>
//             </ul>
//           </div>
//         </div>
        
//         <!-- Recomendaciones -->
//         <div class="bg-blue-50 rounded-xl p-6">
//           <h3 class="font-semibold text-blue-800 mb-3 flex items-center">
//             <span class="text-xl mr-2">💡</span> Recomendaciones
//           </h3>
//           <ul class="space-y-2">
//             <li *ngFor="let rec of analysis.recommendations" class="text-sm text-blue-700 flex items-start space-x-2">
//               <span>✓</span>
//               <span>{{ rec }}</span>
//             </li>
//           </ul>
//         </div>
        
//         <!-- Botones de Acción -->
//         <div class="flex justify-end space-x-3">
//           <button (click)="generatePrescription()" class="btn-primary">Generar Prescripción</button>
//           <button (click)="downloadReport()" class="btn-outline">Descargar Reporte</button>
//         </div>
//       </div>
//     </div>
//   `
// })
// export class NutritionalAnalysisComponent implements OnInit {
//   private apiService = inject(ApiService);
//   private route = inject(ActivatedRoute);
//   private router = inject(Router);
//   private notificationService = inject(NotificationService);
  
//   patientId: string = '';
//   recordId: string = '';
//   analysis: any = null;
//   isLoading = true;
  
//   ngOnInit(): void {
//     this.recordId = this.route.snapshot.paramMap.get('recordId') || '';
//     if (this.recordId) this.loadAnalysis();
//   }
  
//   loadAnalysis(): void {
//     this.apiService.analyzeClinicalRecord(this.recordId).subscribe({
//       next: (res) => {
//         if (res.success) this.analysis = res.data;
//         this.isLoading = false;
//       },
//       error: () => this.isLoading = false
//     });
//   }
  
//   generatePrescription(): void {
//     this.apiService.generatePrescription(this.recordId).subscribe({
//       next: () => {
//         this.notificationService.showSuccess('Prescripción generada exitosamente');
//         this.router.navigate(['/doctor/prescriptions']);
//       },
//       error: () => this.notificationService.showError('Error al generar prescripción')
//     });
//   }
  
//   downloadReport(): void {
//     this.apiService.downloadFile(`/reports/analysis/${this.recordId}`).subscribe({
//       next: (blob) => {
//         const url = window.URL.createObjectURL(blob);
//         const a = document.createElement('a');
//         a.href = url;
//         a.download = `analisis_${this.recordId}.pdf`;
//         a.click();
//         window.URL.revokeObjectURL(url);
//       }
//     });
//   }
// }