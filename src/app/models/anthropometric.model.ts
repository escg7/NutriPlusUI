// src/app/models/anthropometric.model.ts
export interface AnthropometricData {
  id?: string;
  patientId: string;
  recordDate: Date;
  
  // Datos básicos
  weight: number;
  height: number;
  age: number;
  sex: 'male' | 'female' | 'other';
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  
  // Circunferencias
  waistCircumference: number;
  hipCircumference: number;
  neckCircumference: number;
  chestCircumference?: number;
  armCircumference?: number;
  thighCircumference?: number;
  calfCircumference?: number;
  
  // Pliegues cutáneos (mm)
  skinfolds?: {
    tricipital?: number;
    subscapular?: number;
    pectoral?: number;
    abdominal?: number;
    suprailiac?: number;
    thigh?: number;
    medialCalf?: number;
  };
  
  // Diámetros óseos
  boneDiameters?: {
    wrist?: number;
    elbow?: number;
    knee?: number;
    ankle?: number;
  };
  
  // Indicadores calculados
  calculated?: {
    bmi: number;
    bmiCategory: string;
    bodyFatPercentage: number | null;
    leanMassKg: number | null;
    fatMassKg: number | null;
    waistToHipRatio: number | null;
    whrRisk: string | null;
    bmr: number;
    tee: number;
    idealWeight: number;
    adjustedWeight: number;
  };
  
  notes?: string;
}