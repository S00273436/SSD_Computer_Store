import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../data/services/auth-service';


export const authorizedGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if(authService.isAuthenticated$.value) {
        return true;
    } else {
        return router.createUrlTree(['/login'], {
            queryParams: { returnUrl: state.url }
        });
    }
};
