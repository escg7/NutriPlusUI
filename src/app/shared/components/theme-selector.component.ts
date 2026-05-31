// src/app/shared/components/theme-selector/theme-selector.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-theme-selector',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="relative">
      <button (click)="toggleDropdown()" class="btn-ghost btn-icon">
        <span *ngIf="theme === 'light'">☀️</span>
        <span *ngIf="theme === 'dark'">🌙</span>
        <span *ngIf="theme === 'high-contrast'">👁️</span>
      </button>
      
      <div *ngIf="isOpen" class="absolute right-0 mt-2 w-48 bg-card rounded-lg shadow-lg border z-50">
        <div class="p-2 space-y-1">
          <button (click)="setTheme('light')" class="w-full text-left px-3 py-2 rounded hover:bg-tertiary flex items-center gap-2">
            ☀️ Claro
          </button>
          <button (click)="setTheme('dark')" class="w-full text-left px-3 py-2 rounded hover:bg-tertiary flex items-center gap-2">
            🌙 Oscuro
          </button>
          <button (click)="setTheme('high-contrast')" class="w-full text-left px-3 py-2 rounded hover:bg-tertiary flex items-center gap-2">
            👁️ Alto contraste
          </button>
          <hr class="my-2">
          <p class="px-3 text-xs text-tertiary">Colores:</p>
          <button (click)="setColorScheme('primary')" class="w-full text-left px-3 py-2 rounded hover:bg-tertiary flex items-center gap-2">
            <span class="w-4 h-4 rounded-full bg-green-500"></span> Verde
          </button>
          <button (click)="setColorScheme('blue')" class="w-full text-left px-3 py-2 rounded hover:bg-tertiary flex items-center gap-2">
            <span class="w-4 h-4 rounded-full bg-blue-500"></span> Azul
          </button>
          <button (click)="setColorScheme('purple')" class="w-full text-left px-3 py-2 rounded hover:bg-tertiary flex items-center gap-2">
            <span class="w-4 h-4 rounded-full bg-purple-500"></span> Morado
          </button>
          <button (click)="setColorScheme('orange')" class="w-full text-left px-3 py-2 rounded hover:bg-tertiary flex items-center gap-2">
            <span class="w-4 h-4 rounded-full bg-orange-500"></span> Naranja
          </button>
        </div>
      </div>
    </div>
  `
})
export class ThemeSelectorComponent {
  private themeService = inject(ThemeService);
  
  isOpen = false;
  theme: string = 'light';
  
  constructor() {
    this.themeService.theme$.subscribe(t => this.theme = t);
  }
  
  toggleDropdown(): void {
    this.isOpen = !this.isOpen;
  }
  
  setTheme(theme: any): void {
    this.themeService.setTheme(theme);
    this.isOpen = false;
  }
  
  setColorScheme(scheme: any): void {
    this.themeService.setColorScheme(scheme);
    this.isOpen = false;
  }
}