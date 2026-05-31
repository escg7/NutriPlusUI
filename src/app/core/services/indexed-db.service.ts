
import { Injectable } from '@angular/core';
import { Observable, from } from 'rxjs';
import { map } from 'rxjs/operators';

export interface OfflineData {
  id?: number;
  type: 'meal' | 'wellbeing' | 'water' | 'weight';
  data: any;
  timestamp: Date;
  synced: boolean;
  userId: string;
}

@Injectable({ providedIn: 'root' })
export class IndexedDBService {
  private dbName = 'NutriAppDB';
  private dbVersion = 3;
  private db: IDBDatabase | null = null;
  
  constructor() {
    this.initDB();
  }
  
  private initDB(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);
      
      request.onerror = () => reject(request.error);
      
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };
      
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        // Offline data store
        if (!db.objectStoreNames.contains('offlineData')) {
          const store = db.createObjectStore('offlineData', { keyPath: 'id', autoIncrement: true });
          store.createIndex('type', 'type', { unique: false });
          store.createIndex('synced', 'synced', { unique: false });
          store.createIndex('userId', 'userId', { unique: false });
        }
        
        // Food cache by country
        if (!db.objectStoreNames.contains('foodCache')) {
          const foodStore = db.createObjectStore('foodCache', { keyPath: 'id' });
          foodStore.createIndex('countryCode', 'countryCode', { unique: false });
          foodStore.createIndex('category', 'category', { unique: false });
        }
        
        // Patient cache for offline access (doctors)
        if (!db.objectStoreNames.contains('patientCache')) {
          const patientStore = db.createObjectStore('patientCache', { keyPath: 'id' });
          patientStore.createIndex('doctorId', 'doctorId', { unique: false });
        }
        
        // Prescription cache
        if (!db.objectStoreNames.contains('prescriptionCache')) {
          db.createObjectStore('prescriptionCache', { keyPath: 'id' });
        }
        
        // User session cache
        if (!db.objectStoreNames.contains('userCache')) {
          db.createObjectStore('userCache', { keyPath: 'userId' });
        }
      };
    });
  }
  
  private async ensureDB(): Promise<IDBDatabase> {
    if (this.db) return this.db;
    await this.initDB();
    return this.db!;
  }
  
  async addData(storeName: string, data: any): Promise<number> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.add(data);
      request.onsuccess = () => resolve(request.result as number);
      request.onerror = () => reject(request.error);
    });
  }
  
  async getAllData(storeName: string, indexName?: string, indexValue?: any): Promise<any[]> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      
      let request: IDBRequest;
      if (indexName && indexValue !== undefined) {
        const index = store.index(indexName);
        request = index.getAll(indexValue);
      } else {
        request = store.getAll();
      }
      
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  
  async updateData(storeName: string, id: any, data: any): Promise<void> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.put({ ...data, id });
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }
  
  async deleteData(storeName: string, id: any): Promise<void> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }
  
  async clearStore(storeName: string): Promise<void> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.clear();
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }
  
  // Métodos específicos para offline data
  async saveOfflineData(type: string, data: any, userId: string): Promise<number> {
    const offlineItem: OfflineData = {
      type: type as any,
      data,
      timestamp: new Date(),
      synced: false,
      userId
    };
    return this.addData('offlineData', offlineItem);
  }
  
  async getUnsyncedData(userId: string): Promise<OfflineData[]> {
    const allData = await this.getAllData('offlineData');
    return allData.filter(item => !item.synced && item.userId === userId);
  }
  
  async markAsSynced(id: number): Promise<void> {
    const data = await this.getAllData('offlineData');
    const item = data.find(d => d.id === id);
    if (item) {
      await this.updateData('offlineData', id, { ...item, synced: true });
    }
  }
  
  // Cache de alimentos por país
  async cacheFoods(countryCode: string, foods: any[]): Promise<void> {
    await this.clearStore('foodCache');
    for (const food of foods) {
      await this.addData('foodCache', { ...food, countryCode });
    }
  }
  
  async getCachedFoods(countryCode: string): Promise<any[]> {
    const allFoods = await this.getAllData('foodCache');
    return allFoods.filter(f => f.countryCode === countryCode);
  }
  
  // Cache de pacientes para doctores offline
  async cachePatient(patient: any, doctorId: string): Promise<void> {
    await this.addData('patientCache', { ...patient, doctorId });
  }
  
  async getCachedPatients(doctorId: string): Promise<any[]> {
    const allPatients = await this.getAllData('patientCache');
    return allPatients.filter(p => p.doctorId === doctorId);
  }
  
  // Cache de usuario para sesión offline
  async cacheUser(user: any): Promise<void> {
    await this.addData('userCache', { userId: user.id, ...user });
  }
  
  async getCachedUser(userId: string): Promise<any> {
    const users = await this.getAllData('userCache');
    return users.find(u => u.userId === userId);
  }
}
