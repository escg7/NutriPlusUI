// src/app/app.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ThemeService } from './core/services/theme.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule],
  template: `
    <router-outlet></router-outlet>
    
    <!-- Offline indicator -->
    <div *ngIf="!isOnline" class="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50">
      <div class="bg-warning-500 text-white px-4 py-2 rounded-full shadow-lg flex items-center gap-2">
        <span>📡</span>
        <span>Sin conexión. Los cambios se guardarán localmente.</span>
      </div>
    </div>
  `
})
export class AppComponent implements OnInit {
  private themeService = inject(ThemeService);
  isOnline = navigator.onLine;
  
  ngOnInit(): void {
    // El tema ya se aplica automáticamente desde el servicio
    window.addEventListener('online', () => this.isOnline = true);
    window.addEventListener('offline', () => this.isOnline = false);
  }
}






// // src/app/app.component.ts
// import { Component, OnInit, inject } from '@angular/core';
// import { RouterOutlet } from '@angular/router';
// import { CommonModule } from '@angular/common';
// // import { SwUpdate } from '@angular/service-worker';
// import { ToastrModule } from 'ngx-toastr';

// @Component({
//   selector: 'app-root',
//   standalone: true,
//   imports: [RouterOutlet, CommonModule],
//   template: `
//     <router-outlet></router-outlet>
    
//     <!-- Offline indicator -->
//     <div *ngIf="!isOnline" class="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50">
//       <div class="bg-warning-500 text-white px-4 py-2 rounded-full shadow-lg flex items-center gap-2">
//         <span>📡</span>
//         <span>Sin conexión. Los cambios se guardarán localmente.</span>
//       </div>
//     </div>
//   `
// })
// export class AppComponent implements OnInit {
//   // private swUpdate = inject(SwUpdate);
//   isOnline = navigator.onLine;
  
//   ngOnInit(): void {
//     window.addEventListener('online', () => this.isOnline = true);
//     window.addEventListener('offline', () => this.isOnline = false);
    
//     // if (this.swUpdate.isEnabled) {
//     //   this.swUpdate.versionUpdates.subscribe(event => {
//     //     if (event.type === 'VERSION_READY') {
//     //       if (confirm('Nueva versión disponible. ¿Actualizar?')) {
//     //         this.swUpdate.activateUpdate().then(() => document.location.reload());
//     //       }
//     //     }
//     //   });
//     // }
//   }
// }