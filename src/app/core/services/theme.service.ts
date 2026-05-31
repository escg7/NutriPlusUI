// src/app/core/services/theme.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ThemeType = 'light' | 'dark';
export type ColorScheme = 'primary' | 'blue' | 'purple' | 'orange';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private themeSubject = new BehaviorSubject<ThemeType>('light');
  private colorSchemeSubject = new BehaviorSubject<ColorScheme>('primary');
  
  theme$ = this.themeSubject.asObservable();
  colorScheme$ = this.colorSchemeSubject.asObservable();
  
  constructor() {
    this.loadSavedTheme();
  }
  
  private loadSavedTheme(): void {
    const savedTheme = localStorage.getItem('theme') as ThemeType;
    const savedColorScheme = localStorage.getItem('colorScheme') as ColorScheme;
    
    if (savedTheme) {
      this.setTheme(savedTheme);
    } else {
      this.setTheme('light');
    }
    
    if (savedColorScheme) {
      this.setColorScheme(savedColorScheme);
    } else {
      this.setColorScheme('primary');
    }
  }
  
  setTheme(theme: ThemeType): void {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    this.themeSubject.next(theme);
  }
  
  setColorScheme(scheme: ColorScheme): void {
    document.documentElement.setAttribute('data-theme', scheme);
    localStorage.setItem('colorScheme', scheme);
    this.colorSchemeSubject.next(scheme);
  }
  
  toggleTheme(): void {
    const current = this.themeSubject.value;
    const newTheme = current === 'light' ? 'dark' : 'light';
    this.setTheme(newTheme);
  }
  
  getCurrentTheme(): ThemeType {
    return this.themeSubject.value;
  }
  
  getCurrentColorScheme(): ColorScheme {
    return this.colorSchemeSubject.value;
  }
}






// // src/app/core/services/theme.service.ts
// import { Injectable } from '@angular/core';
// import { BehaviorSubject } from 'rxjs';

// export type ThemeType = 'light' | 'dark' | 'high-contrast';
// export type ColorScheme = 'primary' | 'blue' | 'purple' | 'orange';

// @Injectable({ providedIn: 'root' })
// export class ThemeService {
//   private themeSubject = new BehaviorSubject<ThemeType>('light');
//   private colorSchemeSubject = new BehaviorSubject<ColorScheme>('primary');
  
//   theme$ = this.themeSubject.asObservable();
//   colorScheme$ = this.colorSchemeSubject.asObservable();
  
//   constructor() {
//     this.loadSavedTheme();
//   }
  
//   private loadSavedTheme(): void {
//     const savedTheme = localStorage.getItem('theme') as ThemeType;
//     const savedColorScheme = localStorage.getItem('colorScheme') as ColorScheme;
    
//     if (savedTheme) this.setTheme(savedTheme);
//     if (savedColorScheme) this.setColorScheme(savedColorScheme);
//   }
  
//   setTheme(theme: ThemeType): void {
//     document.documentElement.setAttribute('data-theme', theme);
//     localStorage.setItem('theme', theme);
//     this.themeSubject.next(theme);
//   }
  
//   setColorScheme(scheme: ColorScheme): void {
//     document.documentElement.setAttribute('data-theme', scheme);
//     localStorage.setItem('colorScheme', scheme);
//     this.colorSchemeSubject.next(scheme);
//   }
  
//   toggleTheme(): void {
//     const current = this.themeSubject.value;
//     const newTheme = current === 'light' ? 'dark' : 'light';
//     this.setTheme(newTheme);
//   }
  
//   getCurrentTheme(): ThemeType {
//     return this.themeSubject.value;
//   }
// }