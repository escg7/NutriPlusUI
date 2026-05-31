// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', loadComponent: () => import('./features/auth/auth.component').then(m => m.AuthComponent) },
  
  // Rutas de Doctor
  {
    path: 'doctor',
    canActivate: [authGuard],
    loadComponent: () => import('./layouts/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
    children: [
      { path: 'dashboard', loadComponent: () => import('./features/doctor/doctor-dashboard.component').then(m => m.DoctorDashboardComponent) },
      { path: 'patients', loadComponent: () => import('./features/doctor/patients-list.component').then(m => m.PatientsListComponent) },
      { path: 'patients/new', loadComponent: () => import('./features/doctor/patient.component').then(m => m.PatientComponent) },
      { path: 'patients/:id', loadComponent: () => import('./features/doctor/patient-detail.component').then(m => m.PatientDetailComponent) },
      { path: 'clinical-records', loadComponent: () => import('./features/doctor/clinical-records.component').then(m => m.ClinicalRecordsComponent) },
      { path: 'analytics', loadComponent: () => import('./features/doctor/analytics.component').then(m => m.AnalyticsComponent) },
      { path: 'reports', loadComponent: () => import('./features/doctor/reports.component').then(m => m.ReportsComponent) },
      { path: 'patients/:id/analysis', loadComponent: () => import('./features/doctor/nutritional-analysis.component').then(m => m.NutritionalAnalysisComponent) },
      { path: 'patients/:id/clinical-records/new', loadComponent: () => import('./features/doctor/clinical-records.component').then(m => m.ClinicalRecordsComponent) },
      { path: 'patients/:id/clinical-records/:recordId/edit', loadComponent: () => import('./features/doctor/clinical-record.component').then(m => m.ClinicalRecordComponent) },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  // path: 'patients/:id/analysis', component: NutritionalAnalysisComponent },
  
  // Rutas de Paciente
  {
    path: 'patient',
    canActivate: [authGuard],
    loadComponent: () => import('./layouts/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
    children: [
      { path: 'dashboard', loadComponent: () => import('./features/patient/patient-dashboard.component').then(m => m.PatientDashboardComponent) },
      { path: 'tracking', loadComponent: () => import('./features/tracking/tracking-dashboard.component').then(m => m.TrackingDashboardComponent) },
      { path: 'meals', loadComponent: () => import('./features/patient/meals.component').then(m => m.MealsComponent) },
      { path: 'water', loadComponent: () => import('./features/patient/water.component').then(m => m.WaterComponent) },
      { path: 'weight', loadComponent: () => import('./features/patient/weight.component').then(m => m.WeightComponent) },
      { path: 'prescription', loadComponent: () => import('./features/patient/prescription.component').then(m => m.PrescriptionComponent) },
      { path: 'recommendations', loadComponent: () => import('./features/patient/recommendations.component').then(m => m.RecommendationsComponent) },
      { path: 'goals', loadComponent: () => import('./features/goals/goal-settings.component').then(m => m.GoalSettingsComponent) },
      { path: 'progress', loadComponent: () => import('./features/patient/progress.component').then(m => m.ProgressComponent) },
      { path: 'anthropometric', loadComponent: () => import('./features/patient/anthropometric.component').then(m => m.AnthropometricFormComponent) },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  
  // Rutas compartidas
  {
    path: 'chat',
    canActivate: [authGuard],
    loadComponent: () => import('./layouts/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
    children: [
      { path: '', loadComponent: () => import('./features/chat/chat-list.component').then(m => m.ChatListComponent) },
      { path: ':roomId', loadComponent: () => import('./features/chat/chat-room.component').then(m => m.ChatRoomComponent) }
    ]
  },

//   {
//   path: 'patient/anthropometric',
//   canActivate: [authGuard],
//   loadComponent: () => import('./layouts/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
//   children: [
//     { path: '', loadComponent: () => import('./features/patient/anthropometric.component').then(m => m.AnthropometricFormComponent) },
//     { path: ':id', loadComponent: () => import('./features/patient/anthropometric.component').then(m => m.AnthropometricFormComponent) }
//   ]
// },
  
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () => import('./layouts/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
    children: [
      { path: '', loadComponent: () => import('./features/profile/profile.component').then(m => m.ProfileComponent) }
    ]
  },
  
  {
    path: 'settings',
    canActivate: [authGuard],
    loadComponent: () => import('./layouts/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
    children: [
      { path: '', loadComponent: () => import('./features/settings/settings.component').then(m => m.SettingsComponent) }
    ]
  },
  
  {
    path: 'notifications',
    canActivate: [authGuard],
    loadComponent: () => import('./layouts/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
    children: [
      { path: '', loadComponent: () => import('./features/notifications/notifications.component').then(m => m.NotificationsComponent) }
    ]
  },

  {
    path: 'goals',
    canActivate: [authGuard],
    loadComponent: () => import('./layouts/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
    children: [
      { path: '', loadComponent: () => import('./features/goals/goal-settings.component').then(m => m.GoalSettingsComponent) }
    ]
  },
  
  { path: '**', redirectTo: 'login' }
];

// // src/app/app.routes.ts
// import { Routes } from '@angular/router';
// import { authGuard } from './core/guards/auth.guard';

// export const routes: Routes = [
//   { path: '', redirectTo: 'login', pathMatch: 'full' },
  
//   { 
//     path: 'login', 
//     loadComponent: () => import('./features/auth/auth.component').then(m => m.AuthComponent)
//   },
  
//   {
//     path: 'doctor',
//     canActivate: [authGuard],
//     loadComponent: () => import('./layouts/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
//     children: [
//       { 
//         path: '', 
//         loadComponent: () => import('./features/doctor/doctor-dashboard.component').then(m => m.DoctorDashboardComponent) 
//       }
//     ]
//   },
  
//   {
//     path: 'patient',
//     canActivate: [authGuard],
//     loadComponent: () => import('./layouts/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
//     children: [
//       { 
//         path: '', 
//         loadComponent: () => import('./features/patient/patient-dashboard.component').then(m => m.PatientDashboardComponent) 
//       }
//     ]
//   },

//   {
//     path: 'chat',
//     canActivate: [authGuard],
//     loadComponent: () => import('./layouts/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
//     children: [
//       { 
//         path: '', 
//         loadComponent: () => import('./features/chat/chat-list.component').then(m => m.ChatListComponent) 
//       }
//     ]
//   },
  
//   { path: '**', redirectTo: 'login' }
// ];



// // src/app/app.routes.ts
// import { Routes } from '@angular/router';

// export const routes: Routes = [
//   // Redirección por defecto a login
//   { path: '', redirectTo: 'login', pathMatch: 'full' },
  
//   // Página de login (sin guard)
//   { 
//     path: 'login', 
//     loadComponent: () => import('./features/auth/auth.component').then(m => m.AuthComponent)
//   },
  
//   // Dashboard del doctor (con guard)
//  {
//     path: 'doctor',
//     // canActivate: [authGuard, roleGuard],
//     data: { roles: ['doctor', 'admin'] },
//     loadComponent: () => import('./layouts/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
//     children: [
//       { path: '', loadComponent: () => import('./features/doctor/doctor-dashboard.component').then(m => m.DoctorDashboardComponent) },
//       // { path: 'patients/:patientId', loadComponent: () => import('./features/doctor/patient-detail.component').then(m => m.PatientDetailComponent) }
//     ]
//   },
  
//   // Dashboard del paciente (con guard)
//   { 
//     path: 'patient', 
//     loadComponent: () => import('./layouts/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
//     canActivate: [() => {
//       const user = localStorage.getItem('user');
//       if (user && JSON.parse(user).role === 'patient') return true;
//       window.location.href = '/login';
//       return false;
//     }]
//   },
  
//   // Ruta comodín - todo lo demás va a login
//   { path: '**', redirectTo: 'login' }
// ];



// // src/app/app.routes.ts
// import { Routes } from '@angular/router';
// import { authGuard } from './core/guards/auth.guard';
// import { roleGuard } from './core/guards/role.guard';

// export const routes: Routes = [
//   { path: '', redirectTo: '/auth/login', pathMatch: 'full' },
  
//   {
//     path: 'auth',
//     loadComponent: () => import('./features/auth/auth.component').then(m => m.AuthComponent)
//   },
  
//   {
//     path: 'doctor',
//     canActivate: [authGuard, roleGuard],
//     data: { roles: ['doctor', 'admin'] },
//     loadComponent: () => import('./layouts/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
//     children: [
//       { path: '', loadComponent: () => import('./features/doctor/doctor-dashboard.component').then(m => m.DoctorDashboardComponent) },
//       // { path: 'patients/:patientId', loadComponent: () => import('./features/doctor/patient-detail.component').then(m => m.PatientDetailComponent) }
//     ]
//   },
  
//   {
//     path: 'patient',
//     canActivate: [authGuard],
//     loadComponent: () => import('./layouts/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
//     children: [
//       { path: '', loadComponent: () => import('./features/patient/patient-dashboard.component').then(m => m.PatientDashboardComponent) },
//       { path: 'tracking', loadComponent: () => import('./features/tracking/tracking-dashboard.component').then(m => m.TrackingDashboardComponent) }
//     ]
//   },
  
//   {
//     path: 'chat',
//     canActivate: [authGuard],
//     loadComponent: () => import('./layouts/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
//     children: [
//       { path: '', loadComponent: () => import('./features/chat/chat-list.component').then(m => m.ChatListComponent) },
//       { path: ':roomId', loadComponent: () => import('./features/chat/chat-room.component').then(m => m.ChatRoomComponent) }
//     ]
//   },
  
//   { path: '**', redirectTo: '/auth/login' }
// ];