
import { Injectable, inject } from '@angular/core';
import { IndexedDBService, OfflineData } from './indexed-db.service';
import { ApiService } from './api.service';
import { NetworkService } from './network.service';
import { NotificationService } from './notification.service';

@Injectable({ providedIn: 'root' })
export class SyncService {
  private indexedDB = inject(IndexedDBService);
  private apiService = inject(ApiService);
  private networkService = inject(NetworkService);
  private notificationService = inject(NotificationService);
  
  private isSyncing = false;
  
  constructor() {
    this.initAutoSync();
  }
  
  private initAutoSync(): void {
    // Sync cuando la conexión se restablece
    this.networkService.onNetworkStatusChange().subscribe(isOnline => {
      if (isOnline && !this.isSyncing) {
        this.syncAllPendingData();
      }
    });
    
    // Sync periódica cada 30 minutos
    setInterval(() => {
      if (this.networkService.isOnline() && !this.isSyncing) {
        this.syncAllPendingData();
      }
    }, 30 * 60 * 1000);
  }
  
  async syncAllPendingData(): Promise<void> {
    if (this.isSyncing || !this.networkService.isOnline()) {
      return;
    }
    
    this.isSyncing = true;
    const userId = localStorage.getItem('userId') || '';
    
    try {
      const pendingItems = await this.indexedDB.getUnsyncedData(userId);
      
      if (pendingItems.length === 0) {
        this.isSyncing = false;
        return;
      }
      
      console.log(`🔄 Sincronizando ${pendingItems.length} elementos pendientes...`);
      
      let successCount = 0;
      let errorCount = 0;
      
      for (const item of pendingItems) {
        const synced = await this.syncItem(item);
        if (synced) {
          await this.indexedDB.markAsSynced(item.id!);
          successCount++;
        } else {
          errorCount++;
        }
      }
      
      if (successCount > 0) {
        this.notificationService.showSuccess(`Sincronizados ${successCount} elementos`);
      }
      
      if (errorCount > 0) {
        this.notificationService.showWarning(`${errorCount} elementos no pudieron sincronizarse`);
      }
      
      console.log(`✅ Sincronización completada: ${successCount} exitosos, ${errorCount} fallidos`);
      
    } catch (error) {
      console.error('Error en sincronización:', error);
      this.notificationService.showError('Error al sincronizar datos');
    } finally {
      this.isSyncing = false;
    }
  }
  
  private async syncItem(item: OfflineData): Promise<boolean> {
    try {
      switch (item.type) {
        case 'meal':
          await this.apiService.post(`/tracking/patient/${item.data.patientId}/meal`, item.data).toPromise();
          break;
          
        case 'wellbeing':
          await this.apiService.post(`/tracking/patient/${item.data.patientId}/wellbeing`, item.data).toPromise();
          break;
          
        case 'water':
          await this.apiService.post(`/tracking/patient/${item.data.patientId}/water`, { liters: item.data.liters }).toPromise();
          break;
          
        case 'weight':
          await this.apiService.post(`/tracking/patient/${item.data.patientId}/weight`, { weight: item.data.weight }).toPromise();
          break;
          
        default:
          console.warn(`Tipo desconocido: ${item.type}`);
          return false;
      }
      return true;
    } catch (error) {
      console.error(`Error sincronizando ${item.type}:`, error);
      return false;
    }
  }
  
  async saveMealOffline(patientId: string, mealData: any): Promise<void> {
    await this.indexedDB.saveOfflineData('meal', { patientId, ...mealData }, patientId);
    this.notificationService.showInfo('Comida guardada localmente. Se sincronizará cuando haya conexión.');
  }
  
  async saveWellbeingOffline(patientId: string, wellbeingData: any): Promise<void> {
    await this.indexedDB.saveOfflineData('wellbeing', { patientId, ...wellbeingData }, patientId);
  }
  
  async saveWaterOffline(patientId: string, liters: number): Promise<void> {
    await this.indexedDB.saveOfflineData('water', { patientId, liters }, patientId);
  }
  
  async saveWeightOffline(patientId: string, weight: number): Promise<void> {
    await this.indexedDB.saveOfflineData('weight', { patientId, weight }, patientId);
  }
}