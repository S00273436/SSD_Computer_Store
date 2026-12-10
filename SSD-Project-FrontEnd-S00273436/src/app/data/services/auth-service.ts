import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, tap } from 'rxjs';
import { UserInterface } from '../interfaces/user-interface';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root',
})

export class AuthService {
    readonly currentUser$: BehaviorSubject<UserInterface | null>;
    readonly isAuthenticated$: BehaviorSubject<boolean>;

    private http = inject(HttpClient);
    authenticateTimeout: number = 0;
    baseUrl: string = environment.apiUrl + 'auth';

    constructor() {
        this.currentUser$ = new BehaviorSubject<UserInterface | null>(JSON.parse(localStorage.getItem('user') || '{}'));
        const token = localStorage.getItem('accessToken') || '';

        if (token != "") {
            const payload = JSON.parse(atob(token.split('.')[1]));
            const expires = payload.exp * 1000;
            if (expires > Date.now()) {
                this.isAuthenticated$ = new BehaviorSubject<boolean>(true);
                this.startAuthenticateTimer(expires);
            }
            else {
                this.isAuthenticated$ = new BehaviorSubject<boolean>(false);
            }
        }
        else {
            this.isAuthenticated$ = new BehaviorSubject<boolean>(false);
        }
    }

    public logout() {
        localStorage.removeItem('user');
        localStorage.removeItem('accessToken');

        if (this.authenticateTimeout) {
            clearTimeout(this.authenticateTimeout);
        }

        this.currentUser$.next(null);
        this.isAuthenticated$.next(false);
    }

    public login(email: string, password: string) { 
        return this.http.post<any>(`${this.baseUrl}`, { email, password }).pipe(
            tap(response => {
                const accessToken = response.accessToken;

                if(accessToken) { 
                    localStorage.setItem('accessToken', accessToken);
                    this.isAuthenticated$.next(true);
                }

                try {
                    const payload = JSON.parse(atob(accessToken.split('.')[1]));

                    const user: any = {
                        email: payload.email,
                        name: payload.name,
                        role: payload.role,
                    };

                    localStorage.setItem('user', JSON.stringify(user));
                    this.currentUser$.next(user);

                    if(payload.exp) {
                        this.startAuthenticateTimer(payload.exp * 1000);
                    }
                } catch (e) {
                    console.error('Error parsing token payload', e);
                }
            })
        );
    }

    private startAuthenticateTimer(expires: number) {

        // set a timeout to re-authenticate with the api one minute before the token expires

        const timeout = expires - Date.now() - (60 * 1000);

        this.authenticateTimeout = setTimeout(() => {
            if (this.isAuthenticated$.value) {

                // refresh tokens are not implmented yet so we logout instead.

                //this.getNewAccessToken().subscribe();
                this.logout();
            }
        }, timeout);
    }

    public register(name: string, email: string, password: string) {
        return this.http.post<any>(`${environment.apiUrl}users`, { name, email, password });
    }

}
