// src/app/core/services/api.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, retry, timeout } from 'rxjs/operators';

// Definir la interfaz ApiResponse
export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  code?: string;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private baseUrl = 'https://localhost:3000/api';
  
  private readonly DEFAULT_TIMEOUT = 30000;
  private readonly MAX_RETRIES = 2;
  
  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('access_token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    });
  }
  
  private handleError(error: any): Observable<never> {
    let errorMessage = 'Ha ocurrido un error';
    
    if (error.error?.error) {
      errorMessage = error.error.error;
    } else if (error.status === 0) {
      errorMessage = 'Error de conexión. Verifica tu internet.';
    } else if (error.status === 401) {
      errorMessage = 'Sesión expirada. Por favor inicia sesión nuevamente.';
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user');
      window.location.href = '/auth/login';
    } else if (error.status === 403) {
      errorMessage = 'No tienes permisos para realizar esta acción.';
    } else if (error.status === 404) {
      errorMessage = 'Recurso no encontrado.';
    } else if (error.status === 429) {
      errorMessage = 'Demasiadas solicitudes. Intenta más tarde.';
    } else if (error.status === 500) {
      errorMessage = 'Error del servidor. Intenta más tarde.';
    }
    
    return throwError(() => ({ message: errorMessage, status: error.status, data: error.error }));
  }
  
  // Métodos genéricos
  get<T>(endpoint: string, params?: any): Observable<ApiResponse<T>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== undefined && params[key] !== null) {
          httpParams = httpParams.set(key, params[key]);
        }
      });
    }
    
    return this.http.get<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, {
      headers: this.getHeaders(),
      params: httpParams
    }).pipe(
      timeout(this.DEFAULT_TIMEOUT),
      retry(this.MAX_RETRIES),
      catchError(this.handleError)
    );
  }
  
  post<T>(endpoint: string, data?: any): Observable<ApiResponse<T>> {
    return this.http.post<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, data, {
      headers: this.getHeaders()
    }).pipe(
      timeout(this.DEFAULT_TIMEOUT),
      retry(this.MAX_RETRIES),
      catchError(this.handleError)
    );
  }
  
  put<T>(endpoint: string, data?: any): Observable<ApiResponse<T>> {
    return this.http.put<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, data, {
      headers: this.getHeaders()
    }).pipe(
      timeout(this.DEFAULT_TIMEOUT),
      catchError(this.handleError)
    );
  }
  
  delete<T>(endpoint: string): Observable<ApiResponse<T>> {
    return this.http.delete<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, {
      headers: this.getHeaders()
    }).pipe(
      timeout(this.DEFAULT_TIMEOUT),
      catchError(this.handleError)
    );
  }
  
  downloadFile(endpoint: string, params?: any): Observable<Blob> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== undefined && params[key] !== null) {
          httpParams = httpParams.set(key, params[key]);
        }
      });
    }
    
    return this.http.get(`${this.baseUrl}${endpoint}`, {
      headers: this.getHeaders(),
      params: httpParams,
      responseType: 'blob'
    }).pipe(catchError(this.handleError));
  }
  
  // Auth
  login(email: string, password: string): Observable<ApiResponse<{ accessToken: string; refreshToken: string; user: any }>> {
    return this.post('/auth/login', { email, password });
  }
  
  register(userData: any): Observable<ApiResponse> {
    return this.post('/auth/register', userData);
  }
  
  refreshToken(refreshToken: string): Observable<ApiResponse<{ accessToken: string; refreshToken: string }>> {
    return this.post('/auth/refresh-token', { refreshToken });
  }
  
  logout(): Observable<ApiResponse> {
    const refreshToken = localStorage.getItem('refresh_token');
    return this.post('/auth/logout', { refreshToken });
  }
  
  getCurrentUser(): Observable<ApiResponse> {
    return this.get('/auth/me');
  }
  
  // Patients
  getMyPatients(): Observable<ApiResponse<any[]>> {
    return this.get('/patients/my-patients');
  }
  
  getPatientById(patientId: string): Observable<ApiResponse> {
    return this.get(`/patients/${patientId}`);
  }
  
  createPatient(data: any): Observable<ApiResponse> {
    return this.post('/patients', data);
  }
  
  updatePatient(patientId: string, data: any): Observable<ApiResponse> {
    return this.put(`/patients/${patientId}`, data);
  }
  
  deletePatient(patientId: string): Observable<ApiResponse> {
    return this.delete(`/patients/${patientId}`);
  }
  
  // Clinical Records
  getPatientRecords(patientId: string): Observable<ApiResponse<any[]>> {
    return this.get(`/clinical/patient/${patientId}`);
  }
  
  createClinicalRecord(patientId: string, data: any): Observable<ApiResponse> {
    return this.post(`/clinical/patient/${patientId}`, data);
  }
  
  analyzeClinicalRecord(recordId: string): Observable<ApiResponse> {
    return this.post(`/clinical/${recordId}/analyze`, {});
  }
  
  // Nutrition
  generatePrescription(clinicalRecordId: string): Observable<ApiResponse> {
    return this.post(`/nutrition/generate-prescription/${clinicalRecordId}`);
  }
  
  getFoodRecommendations(patientId: string): Observable<ApiResponse> {
    return this.get(`/nutrition/recommendations/${patientId}`);
  }
  
  // Tracking
  getTodayTracking(patientId: string): Observable<ApiResponse> {
    return this.get(`/tracking/patient/${patientId}/today`);
  }
  
  logMeal(patientId: string, data: any): Observable<ApiResponse> {
    return this.post(`/tracking/patient/${patientId}/meal`, data);
  }
  
  logWater(patientId: string, liters: number): Observable<ApiResponse> {
    return this.post(`/tracking/patient/${patientId}/water`, { liters });
  }
  
  logWellbeing(patientId: string, data: any): Observable<ApiResponse> {
    return this.post(`/tracking/patient/${patientId}/wellbeing`, data);
  }
  
  logWeight(patientId: string, weight: number): Observable<ApiResponse> {
    return this.post(`/tracking/patient/${patientId}/weight`, { weight });
  }
  
  // Catalog
  getFoodsByCountry(countryCode: string): Observable<ApiResponse<any[]>> {
    return this.get(`/catalog/foods/by-country/${countryCode}`);
  }
  
  searchFoods(query: string, countryCode?: string): Observable<ApiResponse<any[]>> {
    let params: any = { q: query };
    if (countryCode) params.countryCode = countryCode;
    return this.get('/catalog/foods/search', params);
  }
  
  // Chat
  getChatRooms(): Observable<ApiResponse<any[]>> {
    return this.get('/chat/rooms');
  }
  
  getMessages(roomId: string, limit?: number): Observable<ApiResponse<any[]>> {
    let params: any = {};
    if (limit) params.limit = limit;
    return this.get(`/chat/messages/${roomId}`, params);
  }
  
  getUnreadCount(): Observable<ApiResponse<{ totalUnread: number }>> {
    return this.get('/chat/unread-count');
  }
  
  uploadChatFile(file: File): Observable<ApiResponse<{ fileUrl: string }>> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<ApiResponse<any>>(`${this.baseUrl}/chat/upload`, formData, {
      headers: new HttpHeaders().set('Authorization', `Bearer ${localStorage.getItem('access_token')}`)
    }).pipe(catchError(this.handleError));
  }
  
  // Goals
  getActiveGoals(patientId: string): Observable<ApiResponse> {
    return this.get(`/goals/patient/${patientId}/active`);
  }
  
  setGoals(patientId: string, data: any): Observable<ApiResponse> {
    return this.post(`/goals/patient/${patientId}`, data);
  }
}