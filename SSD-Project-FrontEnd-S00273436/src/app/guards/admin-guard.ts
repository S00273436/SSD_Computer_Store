import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../data/services/auth-service';

export const adminGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if (authService.currentUser$.value?.role === 'admin') {
        return true;
    } else {
        return router.createUrlTree(['/login'], {
            queryParams: { returnUrl: state.url }
        });
    }

};
