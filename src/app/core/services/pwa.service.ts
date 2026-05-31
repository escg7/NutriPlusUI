// // src/app/core/services/pwa.service.ts
// import { Injectable, inject } from '@angular/core';
// import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
// import { filter } from 'rxjs/operators';
// import { NotificationService } from './notification.service';

// @Injectable({ providedIn: 'root' })
// export class PwaService {
//   private swUpdate = inject(SwUpdate);
//   private notificationService = inject(NotificationService);
  
//   public deferredPrompt: any;
  
//   constructor() {
//     this.checkForUpdates();
//     this.listenForInstallPrompt();
//   }
  
//   private checkForUpdates(): void {
//     if (this.swUpdate.isEnabled) {
//       setInterval(() => {
//         this.swUpdate.checkForUpdate();
//       }, 6 * 60 * 60 * 1000);
      
//       this.swUpdate.versionUpdates.pipe(
//         filter((evt): evt is VersionReadyEvent => evt.type === 'VERSION_READY')
//       ).subscribe(() => {
//         this.notificationService.showInfo('Nueva versión disponible. Actualiza la aplicación.');
//       });
//     }
//   }
  
//   activateUpdate(): void {
//     if (this.swUpdate.isEnabled) {
//       this.swUpdate.activateUpdate().then(() => {
//         document.location.reload();
//       });
//     }
//   }
  
//   private listenForInstallPrompt(): void {
//     window.addEventListener('beforeinstallprompt', (event) => {
//       event.preventDefault();
//       this.deferredPrompt = event;
//     });
//   }
  
//   async installPwa(): Promise<boolean> {
//     if (!this.deferredPrompt) return false;
    
//     this.deferredPrompt.prompt();
//     const result = await this.deferredPrompt.userChoice;
//     this.deferredPrompt = null;
    
//     return result.outcome === 'accepted';
//   }
  
//   canInstall(): boolean {
//     return !!this.deferredPrompt;
//   }
// }



// // // src/app/core/services/pwa.service.ts
// // import { Injectable, inject } from '@angular/core';
// // import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
// // import { filter } from 'rxjs/operators';
// // import { NotificationService } from './notification.service';

// // @Injectable({ providedIn: 'root' })
// // export class PwaService {
// //   private swUpdate = inject(SwUpdate);
// //   private notificationService = inject(NotificationService);
  
// //   public deferredPrompt: any;
  
// //   constructor() {
// //     this.checkForUpdates();
// //     this.listenForInstallPrompt();
// //   }
  
// //   private checkForUpdates(): void {
// //     if (this.swUpdate.isEnabled) {
// //       setInterval(() => {
// //         this.swUpdate.checkForUpdate();
// //       }, 6 * 60 * 60 * 1000);
      
// //       this.swUpdate.versionUpdates.pipe(
// //         filter((evt): evt is VersionReadyEvent => evt.type === 'VERSION_READY')
// //       ).subscribe(() => {
// //         this.notificationService.showInfo('Nueva versión disponible. Actualiza la aplicación.', 'Actualización', {
// //           duration: 0,
// //           action: 'Actualizar',
// //           onClick: () => this.activateUpdate()
// //         });
// //       });
// //     }
// //   }
  
// //   activateUpdate(): void {
// //     if (this.swUpdate.isEnabled) {
// //       this.swUpdate.activateUpdate().then(() => {
// //         document.location.reload();
// //       });
// //     }
// //   }
  
// //   private listenForInstallPrompt(): void {
// //     window.addEventListener('beforeinstallprompt', (event) => {
// //       event.preventDefault();
// //       this.deferredPrompt = event;
// //     });
// //   }
  
// //   async installPwa(): Promise<boolean> {
// //     if (!this.deferredPrompt) return false;
    
// //     this.deferredPrompt.prompt();
// //     const result = await this.deferredPrompt.userChoice;
// //     this.deferredPrompt = null;
    
// //     return result.outcome === 'accepted';
// //   }
  
// //   canInstall(): boolean {
// //     return !!this.deferredPrompt;
// //   }
// // }