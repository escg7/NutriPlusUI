// src/app/layouts/main-layout/main-layout.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ThemeSelectorComponent } from '../../shared/components/theme-selector.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, ThemeSelectorComponent],
  template: `
    <div class="min-h-screen bg-gray-100">
      <!-- Sidebar -->
      <aside class="fixed inset-y-0 left-0 z-30 w-64 bg-white shadow-lg transform transition-transform duration-300"
             [class.-translate-x-full]="isSidebarCollapsed"
             [class.translate-x-0]="!isSidebarCollapsed">
        
        <!-- Logo -->
        <div class="flex items-center justify-between p-4 border-b">
          <div class="flex items-center space-x-2">
            <span class="text-2xl">🥗</span>
            <span class="text-xl font-bold text-primary-600">NutriPlus</span>
          </div>
          <button (click)="toggleSidebar()" class="lg:hidden text-gray-500">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>
        
        <!-- User Info -->
        <div class="p-4 border-b bg-gradient-to-r from-primary-50 to-white">
          <div class="flex items-center space-x-3">
            <img [src]="user?.profileImage || 'assets/default-avatar.png'" 
                 class="w-10 h-10 rounded-full object-cover border-2 border-primary-500">
            <div>
              <p class="font-semibold text-gray-800">{{ user?.fullName }}</p>
              <p class="text-xs text-gray-500 capitalize">
                {{ user?.role === 'doctor' ? '👨‍⚕️ Nutricionista' : user?.role === 'patient' ? '👤 Paciente' : '👑 Administrador' }}
              </p>
            </div>
          </div>
        </div>
        
        <!-- Navigation - Versión Completa -->
        <nav class="flex-1 p-4 space-y-1 overflow-y-auto" style="max-height: calc(100vh - 180px);">
          
          <!-- ========== SECCIÓN: DASHBOARD ========== -->
          <div class="text-xs font-semibold text-gray-400 uppercase tracking-wider mt-2 mb-2">Principal</div>
          
          <!-- Dashboard Doctor -->
          <a *ngIf="user?.role === 'doctor'" 
             routerLink="/doctor/dashboard" 
             routerLinkActive="bg-primary-50 text-primary-700"
             class="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path>
            </svg>
            <span>Dashboard</span>
          </a>
          
          <!-- Dashboard Paciente -->
          <a *ngIf="user?.role === 'patient'" 
             routerLink="/patient/dashboard" 
             routerLinkActive="bg-primary-50 text-primary-700"
             class="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path>
            </svg>
            <span>Inicio</span>
          </a>
          
          <!-- ========== SECCIÓN: GESTIÓN DE PACIENTES (DOCTOR) ========== -->
          <div *ngIf="user?.role === 'doctor'" class="text-xs font-semibold text-gray-400 uppercase tracking-wider mt-4 mb-2">Pacientes</div>
          
          <a *ngIf="user?.role === 'doctor'" 
             routerLink="/doctor/patients" 
             routerLinkActive="bg-primary-50 text-primary-700"
             class="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path>
            </svg>
            <span>Mis Pacientes</span>
          </a>
          
          <a *ngIf="user?.role === 'doctor'" 
             routerLink="/doctor/patients/new" 
             routerLinkActive="bg-primary-50 text-primary-700"
             class="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"></path>
            </svg>
            <span>Nuevo Paciente</span>
          </a>
          
          <!-- ========== SECCIÓN: SEGUIMIENTO (PACIENTE) ========== -->
          <div *ngIf="user?.role === 'patient'" class="text-xs font-semibold text-gray-400 uppercase tracking-wider mt-4 mb-2">Seguimiento</div>
          
          <a *ngIf="user?.role === 'patient'" 
             routerLink="/patient/tracking" 
             routerLinkActive="bg-primary-50 text-primary-700"
             class="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
            </svg>
            <span>Seguimiento Diario</span>
          </a>
          
          <a *ngIf="user?.role === 'patient'" 
             routerLink="/patient/meals" 
             routerLinkActive="bg-primary-50 text-primary-700"
             class="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
            </svg>
            <span>Registrar Comida</span>
          </a>
          
          <a *ngIf="user?.role === 'patient'" 
             routerLink="/patient/water" 
             routerLinkActive="bg-primary-50 text-primary-700"
             class="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"></path>
            </svg>
            <span>Registrar Agua</span>
          </a>
          
          <a *ngIf="user?.role === 'patient'" 
             routerLink="/patient/weight" 
             routerLinkActive="bg-primary-50 text-primary-700"
             class="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"></path>
            </svg>
            <span>Registrar Peso</span>
          </a>

          <!-- En la sección de Seguimiento -->
          <a *ngIf="user?.role === 'patient'" 
            routerLink="/patient/anthropometric" 
            routerLinkActive="bg-primary-50 text-primary-700"
            class="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
            </svg>
            <span>Medidas Corporales</span>
          </a>
          
          <!-- ========== SECCIÓN: PLAN NUTRICIONAL ========== -->
          <div class="text-xs font-semibold text-gray-400 uppercase tracking-wider mt-4 mb-2">Nutrición</div>
          
          <a *ngIf="user?.role === 'patient'" 
             routerLink="/patient/prescription" 
             routerLinkActive="bg-primary-50 text-primary-700"
             class="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
            </svg>
            <span>Plan Nutricional</span>
          </a>
          
          <a *ngIf="user?.role === 'patient'" 
             routerLink="/patient/recommendations" 
             routerLinkActive="bg-primary-50 text-primary-700"
             class="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            <span>Recomendaciones</span>
          </a>
          
          <!-- ========== SECCIÓN: METAS ========== -->
          <div *ngIf="user?.role === 'patient'" class="text-xs font-semibold text-gray-400 uppercase tracking-wider mt-4 mb-2">Metas</div>
          
          <a *ngIf="user?.role === 'patient'" 
             routerLink="/patient/goals" 
             routerLinkActive="bg-primary-50 text-primary-700"
             class="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
            </svg>
            <span>Mis Metas</span>
          </a>
          
          <a *ngIf="user?.role === 'patient'" 
             routerLink="/patient/progress" 
             routerLinkActive="bg-primary-50 text-primary-700"
             class="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
            </svg>
            <span>Mi Progreso</span>
          </a>
          
          <!-- ========== SECCIÓN: EXPEDIENTES (DOCTOR) ========== -->
          <div *ngIf="user?.role === 'doctor'" class="text-xs font-semibold text-gray-400 uppercase tracking-wider mt-4 mb-2">Expedientes</div>
          
          <a *ngIf="user?.role === 'doctor'" 
             routerLink="/doctor/clinical-records" 
             routerLinkActive="bg-primary-50 text-primary-700"
             class="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
            </svg>
            <span>Expedientes Clínicos</span>
          </a>
          
          <a *ngIf="user?.role === 'doctor'" 
             routerLink="/doctor/analytics" 
             routerLinkActive="bg-primary-50 text-primary-700"
             class="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
            </svg>
            <span>Análisis Nutricional</span>
          </a>
          
          <!-- ========== SECCIÓN: REPORTES ========== -->
          <div *ngIf="user?.role === 'doctor'" class="text-xs font-semibold text-gray-400 uppercase tracking-wider mt-4 mb-2">Reportes</div>
          
          <a *ngIf="user?.role === 'doctor'" 
             routerLink="/doctor/reports" 
             routerLinkActive="bg-primary-50 text-primary-700"
             class="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
            </svg>
            <span>Generar Reportes</span>
          </a>
          
          <!-- ========== SECCIÓN: COMUNICACIÓN ========== -->
          <div class="text-xs font-semibold text-gray-400 uppercase tracking-wider mt-4 mb-2">Comunicación</div>
          
          <!-- Chat (visible para ambos) -->
          <a routerLink="/chat" 
             routerLinkActive="bg-primary-50 text-primary-700"
             class="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
            </svg>
            <span>Mensajes</span>
            <span *ngIf="unreadCount > 0" class="ml-auto bg-red-500 text-white text-xs rounded-full px-2 py-0.5">{{ unreadCount }}</span>
          </a>
          
          <!-- Notificaciones -->
          <a routerLink="/notifications" 
             routerLinkActive="bg-primary-50 text-primary-700"
             class="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path>
            </svg>
            <span>Notificaciones</span>
            <span *ngIf="notificationCount > 0" class="ml-auto bg-red-500 text-white text-xs rounded-full px-2 py-0.5">{{ notificationCount }}</span>
          </a>
          
          <!-- ========== SECCIÓN: CONFIGURACIÓN ========== -->
          <div class="text-xs font-semibold text-gray-400 uppercase tracking-wider mt-4 mb-2">Configuración</div>
          
          <a routerLink="/profile" 
             routerLinkActive="bg-primary-50 text-primary-700"
             class="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
            </svg>
            <span>Mi Perfil</span>
          </a>
          
          <a routerLink="/settings" 
             routerLinkActive="bg-primary-50 text-primary-700"
             class="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
            </svg>
            <span>Configuración</span>
          </a>
          
          <!-- ========== BOTÓN CERRAR SESIÓN ========== -->
          <div class="border-t my-4"></div>
          
          <button (click)="logout()" 
                  class="w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
            </svg>
            <span>Cerrar Sesión</span>
          </button>
        </nav>
      </aside>
      
      <!-- Overlay para móvil -->
      <div *ngIf="!isSidebarCollapsed" 
           class="fixed inset-0 z-20 bg-black bg-opacity-50 lg:hidden"
           (click)="toggleSidebar()"></div>
      
      <!-- Main Content -->
      <div class="lg:ml-64 transition-all duration-300"
           [class.ml-0]="isSidebarCollapsed"
           [class.lg:ml-64]="!isSidebarCollapsed">
        
        <!-- Top Navbar -->
        <header class="bg-white shadow-sm sticky top-0 z-10">
          <div class="flex items-center justify-between px-4 py-3">
            <button (click)="toggleSidebar()" class="text-gray-500 hover:text-gray-700">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
              </svg>
            </button>
            
            <div class="flex items-center space-x-4">
              <span class="text-sm text-gray-500">{{ currentDate | date:'EEEE, d MMMM' }}</span>
            </div>
            <div class="flex items-center space-x-3">
              <app-theme-selector></app-theme-selector>
              <button (click)="logout()" class="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
                </svg>
              </button>
            </div>
          </div>
        </header>
        
        <!-- Page Content -->
        <main class="p-4">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `
})
export class MainLayoutComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  
  user: any = null;
  isSidebarCollapsed = true;
  unreadCount = 0;
  notificationCount = 0;
  currentDate = new Date();
  
  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();
    console.log('Usuario en menú:', this.user);
  }
  
  toggleSidebar(): void {
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
  }
  
  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}





// // src/app/layouts/main-layout/main-layout.component.ts
// import { Component, OnInit, inject } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
// import { AuthService } from '../../core/services/auth.service';
// import { ChatService } from '../../core/services/chat.service';

// @Component({
//   selector: 'app-main-layout',
//   standalone: true,
//   imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
//   template: `
//     <div class="min-h-screen bg-gray-100">
//       <!-- Sidebar -->
//       <aside class="fixed inset-y-0 left-0 z-30 w-64 bg-white shadow-lg transform transition-transform duration-300"
//              [class.-translate-x-full]="isSidebarCollapsed"
//              [class.translate-x-0]="!isSidebarCollapsed">
        
//         <!-- Logo -->
//         <div class="flex items-center justify-between p-4 border-b">
//           <div class="flex items-center space-x-2">
//             <span class="text-2xl">🥗</span>
//             <span class="text-xl font-bold text-primary-600">NutriPlus</span>
//           </div>
//           <button (click)="toggleSidebar()" class="lg:hidden text-gray-500">
//             <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
//             </svg>
//           </button>
//         </div>
        
//         <!-- User Info -->
//         <div class="p-4 border-b bg-gradient-to-r from-primary-50 to-white">
//           <div class="flex items-center space-x-3">
//             <img [src]="user?.profileImage || 'assets/default-avatar.png'" 
//                  class="w-10 h-10 rounded-full object-cover border-2 border-primary-500">
//             <div>
//               <p class="font-semibold text-gray-800">{{ user?.fullName }}</p>
//               <p class="text-xs text-gray-500 capitalize">
//                 {{ user?.role === 'doctor' ? '👨‍⚕️ Nutricionista' : '👤 Paciente' }}
//               </p>
//             </div>
//           </div>
//         </div>
        
//         <!-- Navigation -->
//         <nav class="flex-1 p-4 space-y-1">
//           <!-- Dashboard -->
//           <a *ngIf="user?.role === 'doctor'" 
//              routerLink="/doctor" 
//              routerLinkActive="bg-primary-50 text-primary-700"
//              class="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100">
//             <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path>
//             </svg>
//             <span>Dashboard</span>
//           </a>
          
//           <a *ngIf="user?.role === 'patient'" 
//              routerLink="/patient" 
//              routerLinkActive="bg-primary-50 text-primary-700"
//              class="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100">
//             <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path>
//             </svg>
//             <span>Inicio</span>
//           </a>
          
//           <!-- Seguimiento (paciente) -->
//           <a *ngIf="user?.role === 'patient'" 
//              routerLink="/patient/tracking" 
//              routerLinkActive="bg-primary-50 text-primary-700"
//              class="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100">
//             <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
//             </svg>
//             <span>Seguimiento</span>
//           </a>
          
//           <!-- Chat -->
//           <a routerLink="/chat" 
//              routerLinkActive="bg-primary-50 text-primary-700"
//              class="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100">
//             <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
//             </svg>
//             <span>Mensajes</span>
//             <span *ngIf="unreadCount > 0" class="ml-auto bg-red-500 text-white text-xs rounded-full px-2 py-0.5">{{ unreadCount }}</span>
//           </a>
          
//           <!-- Cerrar Sesión -->
//           <button (click)="logout()" 
//                   class="w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 mt-8">
//             <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
//             </svg>
//             <span>Cerrar Sesión</span>
//           </button>
//         </nav>
//       </aside>
      
//       <!-- Overlay -->
//       <div *ngIf="!isSidebarCollapsed" 
//            class="fixed inset-0 z-20 bg-black bg-opacity-50 lg:hidden"
//            (click)="toggleSidebar()"></div>
      
//       <!-- Main Content -->
//       <div class="lg:ml-64 transition-all duration-300"
//            [class.ml-0]="isSidebarCollapsed"
//            [class.lg:ml-64]="!isSidebarCollapsed">
        
//         <!-- Top Navbar -->
//         <header class="bg-white shadow-sm sticky top-0 z-10">
//           <div class="flex items-center justify-between px-4 py-3">
//             <button (click)="toggleSidebar()" class="text-gray-500 hover:text-gray-700">
//               <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
//               </svg>
//             </button>
            
//             <div class="flex items-center space-x-4">
//               <button (click)="logout()" class="text-gray-500 hover:text-gray-700">
//                 <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
//                 </svg>
//               </button>
//             </div>
//           </div>
//         </header>
        
//         <!-- Page Content -->
//         <main class="p-4">
//           <router-outlet></router-outlet>
//         </main>
//       </div>
//     </div>
//   `
// })
// export class MainLayoutComponent implements OnInit {
//   private authService = inject(AuthService);
//   private router = inject(Router);
//   private chatService = inject(ChatService);
  
//   user: any = null;
//   isSidebarCollapsed = true;
//   unreadCount = 0;
  
//   ngOnInit(): void {
//     this.user = this.authService.getCurrentUser();
//     this.loadUnreadCount();
    
//     this.chatService.onUnreadCountUpdate().subscribe(count => {
//       this.unreadCount = count;
//     });
//   }
  
//   loadUnreadCount(): void {
//     // Cargar contador de mensajes no leídos
//   }
  
//   toggleSidebar(): void {
//     this.isSidebarCollapsed = !this.isSidebarCollapsed;
//   }
  
//   logout(): void {
//     this.authService.logout();
//   }
// }