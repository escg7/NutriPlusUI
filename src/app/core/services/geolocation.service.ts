// src/app/core/services/geolocation.service.ts
import { Injectable } from '@angular/core';
import { Observable, of, from } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

export interface UserLocation {
  country: string;
  countryCode: string;
  region: string;
  city: string;
  timezone: string;
  mealTimes: {
    breakfast: string;
    lunch: string;
    dinner: string;
    snacks: string[];
  };
}

@Injectable({ providedIn: 'root' })
export class GeolocationService {
  private cachedLocation: UserLocation | null = null;
  
  private countryMealTimes: Record<string, any> = {
    ES: { breakfast: '08:00-09:30', lunch: '14:00-15:30', dinner: '21:00-22:30', snacks: ['11:00', '17:00'] },
    MX: { breakfast: '07:00-08:30', lunch: '14:00-15:00', dinner: '20:00-21:00', snacks: ['10:00', '16:00'] },
    AR: { breakfast: '08:00-09:30', lunch: '12:30-14:00', dinner: '20:30-22:00', snacks: ['10:30', '17:00'] },
    CO: { breakfast: '07:00-08:00', lunch: '13:00-14:00', dinner: '19:00-20:00', snacks: ['10:00', '16:00'] },
    US: { breakfast: '07:00-08:00', lunch: '12:00-13:00', dinner: '18:00-19:00', snacks: ['10:00', '15:00'] },
    default: { breakfast: '08:00-09:00', lunch: '13:00-14:00', dinner: '20:00-21:00', snacks: ['11:00', '17:00'] }
  };
  
  getUserLocation(): Observable<UserLocation> {
    if (this.cachedLocation) {
      return of(this.cachedLocation);
    }
    
    return this.getCountryFromIP().pipe(
      map(location => {
        const mealTimes = this.countryMealTimes[location.countryCode] || this.countryMealTimes['default'];
        this.cachedLocation = {
          ...location,
          mealTimes
        };
        return this.cachedLocation!;
      })
    );
  }
  
  private getCountryFromIP(): Observable<{ country: string; countryCode: string; region: string; city: string; timezone: string }> {
    return from(fetch('https://ipapi.co/json/')
      .then(response => response.json())
      .then(data => ({
        country: data.country_name || 'España',
        countryCode: data.country_code || 'ES',
        region: data.region || '',
        city: data.city || '',
        timezone: data.timezone || 'Europe/Madrid'
      }))
      .catch(() => ({
        country: 'España',
        countryCode: 'ES',
        region: '',
        city: '',
        timezone: 'Europe/Madrid'
      }))
    );
  }
  
  getMealTimesByCountry(countryCode: string): { breakfast: string; lunch: string; dinner: string; snacks: string[] } {
    return this.countryMealTimes[countryCode] || this.countryMealTimes['default'];
  }
}