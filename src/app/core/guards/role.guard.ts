
import { inject } from '@angular/core';
import { Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard = (route: ActivatedRouteSnapshot) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  const requiredRoles = route.data['roles'] as string[];
  const userRole = authService.getUserRole()  || '';
  
  if (requiredRoles.includes(userRole)) {
    return true;
  }
  
  if (userRole === 'doctor') {
    router.navigate(['/doctor']);
  } else if (userRole === 'patient') {
    router.navigate(['/patient']);
  } else {
    router.navigate(['/auth/login']);
  }
  
  return false;
};