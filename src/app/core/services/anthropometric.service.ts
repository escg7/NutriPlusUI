// src/app/core/services/anthropometric.service.ts
import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';
import { AnthropometricData } from '../../models/anthropometric.model';

@Injectable({ providedIn: 'root' })
export class AnthropometricService {
  private apiService = inject(ApiService);
  
  // CRUD Operations
  getMeasurements(patientId: string): Observable<any> {
    return this.apiService.get(`/anthropometric/patient/${patientId}`);
  }
  
  getMeasurementById(id: string): Observable<any> {
    return this.apiService.get(`/anthropometric/${id}`);
  }
  
  createMeasurement(data: AnthropometricData): Observable<any> {
    return this.apiService.post('/anthropometric', data);
  }
  
  updateMeasurement(id: string, data: AnthropometricData): Observable<any> {
    return this.apiService.put(`/anthropometric/${id}`, data);
  }
  
  deleteMeasurement(id: string): Observable<any> {
    return this.apiService.delete(`/anthropometric/${id}`);
  }
  
  getLatestMeasurement(patientId: string): Observable<any> {
    return this.apiService.get(`/anthropometric/patient/${patientId}/latest`);
  }
  
  getMeasurementHistory(patientId: string, limit?: number): Observable<any> {
    let url = `/anthropometric/patient/${patientId}/history`;
    if (limit) url += `?limit=${limit}`;
    return this.apiService.get(url);
  }
  
  // Calcular indicadores
  calculateIndicators(data: Partial<AnthropometricData>): any {
    const { weight, height, age, sex, waistCircumference, hipCircumference, neckCircumference, skinfolds } = data;
    
    // IMC
    const heightM = (height || 0) / 100;
    const bmi = (weight || 0) / (heightM * heightM);
    
    // Categoría IMC
    let bmiCategory = '';
    if (bmi < 18.5) bmiCategory = 'Bajo peso';
    else if (bmi < 25) bmiCategory = 'Peso normal';
    else if (bmi < 30) bmiCategory = 'Sobrepeso';
    else if (bmi < 35) bmiCategory = 'Obesidad grado I';
    else if (bmi < 40) bmiCategory = 'Obesidad grado II';
    else bmiCategory = 'Obesidad grado III';
    
    // % Grasa corporal (método Navy)
    let bodyFatPercentage = null;
    if (waistCircumference && neckCircumference && height) {
      const heightInches = height / 2.54;
      const waistInches = waistCircumference / 2.54;
      const neckInches = neckCircumference / 2.54;
      
      if (sex === 'male') {
        bodyFatPercentage = 86.01 * Math.log10(waistInches - neckInches) - 70.041 * Math.log10(heightInches) + 36.76;
      } else if (sex === 'female' && hipCircumference) {
        const hipInches = hipCircumference / 2.54;
        bodyFatPercentage = 163.205 * Math.log10(waistInches + hipInches - neckInches) - 97.684 * Math.log10(heightInches) - 78.387;
      }
      bodyFatPercentage = Math.round(bodyFatPercentage! * 10) / 10;
    }
    
    // % Grasa corporal (método de pliegues - Jackson & Pollock)
    if (skinfolds && age && sex) {
      let sum3 = 0;
      if (sex === 'male') {
        sum3 = (skinfolds.pectoral || 0) + (skinfolds.abdominal || 0) + (skinfolds.thigh || 0);
        const density = 1.10938 - (0.0008267 * sum3) + (0.0000016 * sum3 * sum3) - (0.0002574 * age);
        bodyFatPercentage = (4.95 / density - 4.5) * 100;
      } else {
        sum3 = (skinfolds.tricipital || 0) + (skinfolds.suprailiac || 0) + (skinfolds.thigh || 0);
        const density = 1.0994921 - (0.0009929 * sum3) + (0.0000023 * sum3 * sum3) - (0.0001392 * age);
        bodyFatPercentage = (4.95 / density - 4.5) * 100;
      }
      bodyFatPercentage = Math.round(bodyFatPercentage * 10) / 10;
    }
    
    const leanMassKg = bodyFatPercentage ? (weight || 0) * (1 - bodyFatPercentage / 100) : null;
    const fatMassKg = bodyFatPercentage ? (weight || 0) - (leanMassKg || 0) : null;
    
    // Relación cintura-cadera
    let waistToHipRatio = null;
    let whrRisk = null;
    if (waistCircumference && hipCircumference) {
      waistToHipRatio = waistCircumference / hipCircumference;
      if (sex === 'male') {
        if (waistToHipRatio < 0.85) whrRisk = 'Bajo riesgo';
        else if (waistToHipRatio < 0.90) whrRisk = 'Riesgo moderado';
        else whrRisk = 'Alto riesgo cardiovascular';
      } else {
        if (waistToHipRatio < 0.75) whrRisk = 'Bajo riesgo';
        else if (waistToHipRatio < 0.80) whrRisk = 'Riesgo moderado';
        else whrRisk = 'Alto riesgo cardiovascular';
      }
    }
    
    // TMB (Mifflin-St Jeor)
    let bmr = 0;
    if (sex === 'male') {
      bmr = 10 * (weight || 0) + 6.25 * (height || 0) - 5 * (age || 0) + 5;
    } else {
      bmr = 10 * (weight || 0) + 6.25 * (height || 0) - 5 * (age || 0) - 161;
    }
    
    // Factor de actividad
    const activityFactors = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      active: 1.725,
      very_active: 1.9
    };
    const tee = bmr * (activityFactors[data.activityLevel || 'moderate'] || 1.55);
    
    // Peso ideal (fórmula de Devine)
    let idealWeight = 0;
    if (sex === 'male') {
      idealWeight = 50 + 2.3 * ((height || 0) - 152.4) / 2.54;
    } else {
      idealWeight = 45.5 + 2.3 * ((height || 0) - 152.4) / 2.54;
    }
    idealWeight = Math.round(idealWeight * 10) / 10;
    
    // Peso ajustado
    const adjustedWeight = idealWeight + ((weight || 0) - idealWeight) * 0.25;
    
    return {
      bmi: Math.round(bmi * 10) / 10,
      bmiCategory,
      bodyFatPercentage,
      leanMassKg: leanMassKg ? Math.round(leanMassKg * 10) / 10 : null,
      fatMassKg: fatMassKg ? Math.round(fatMassKg * 10) / 10 : null,
      waistToHipRatio: waistToHipRatio ? Math.round(waistToHipRatio * 100) / 100 : null,
      whrRisk,
      bmr: Math.round(bmr),
      tee: Math.round(tee),
      idealWeight,
      adjustedWeight: Math.round(adjustedWeight * 10) / 10
    };
  }
}