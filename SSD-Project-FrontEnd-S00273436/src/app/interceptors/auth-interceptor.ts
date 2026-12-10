import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../data/services/auth-service';
import { environment } from '../../environments/environment';
import { catchError, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const router = inject(Router);
    const authService = inject(AuthService);
    const apiUri = environment.apiUrl;

    const jwt = localStorage.getItem('accessToken');

    let authRequest = req;

    const isApiRequest = req.url.startsWith(apiUri);
    
    if(isApiRequest && jwt) { 
        authRequest = req.clone({
            setHeaders: { Authorization: `Bearer ${jwt}` }
        });
    }

    return next(authRequest).pipe(
        catchError((err) => {
            if (err instanceof HttpErrorResponse) {
                // Handle 401 Unauthorized - Token expired or invalid
                if (err.status === 401) {
                    console.warn('Token expired or invalid. Logging out user.');
                    authService.logout();
                    router.navigate(['/login']);
                }
            }
            // Re-throw the error so components can handle specific error messages if needed
            return throwError(() => err);
            })
        );
};
