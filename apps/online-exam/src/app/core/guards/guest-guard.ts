import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStateService } from '../services/auth-state';

export const guestGuard: CanActivateFn = (route, state) => {

  const authState = inject(AuthStateService);
  const router = inject(Router);

  console.log('Guest Guard:', authState.status());

  if (authState.isAuthenticated()) {
    return router.createUrlTree(['/diplomas']);
  }

  return true;

};
