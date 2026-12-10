import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Observable, Subject, catchError, shareReplay, startWith, switchMap, tap, throwError } from 'rxjs';
import { UserInterface } from '../interfaces/user-interface';

@Injectable({
    providedIn: 'root',
})

export class UserService {
    private readonly http = inject(HttpClient);
    private readonly refreshUsersTrigger$ = new Subject<void>();
    private readonly baseUrl: string = environment.apiUrl + 'users';
    private readonly changeRoleApiUrl: string = environment.changeUserRoleApiUrl;

    readonly users$: Observable<UserInterface[]> = this.refreshUsersTrigger$.pipe(
        startWith(void 0),
        switchMap(() => this.http.get<UserInterface[]>(this.baseUrl)),
        shareReplay(1)
    );

    refreshUsers(): void { this.refreshUsersTrigger$.next(); }

    getUsers(): Observable<UserInterface[]> {
        return this.users$;
    }

    createUser(user: Partial<UserInterface>): Observable<UserInterface> {
        return this.http.post<UserInterface>(this.baseUrl, user).pipe(
            tap(() => this.refreshUsers()),
            catchError((error) => throwError(() => error))
        );
    }

    updateUser(id: string, user: Partial<UserInterface>): Observable<UserInterface> {
        return this.http.put<UserInterface>(`${this.baseUrl}/${id}`, user).pipe(
            tap(() => this.refreshUsers()),
            catchError((error) => throwError(() => error))
        );
    }

    deleteUser(id: string): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(
            tap(() => this.refreshUsers()),
            catchError((error) => throwError(() => error))
        );
    }

    changeUserRole(email: string, role: string): Observable<{ message: string; email: string; role: string }> {
        const jwt = localStorage.getItem('accessToken') || '';
        const headers = new HttpHeaders({
            Authorization: `Bearer ${jwt}`,
            'Content-Type': 'application/json'
        });

        return this.http.put<{ message: string; email: string; role: string }>(
            this.changeRoleApiUrl,
            { email, role: role.toLowerCase() },
            { headers }
        ).pipe(
            tap(() => this.refreshUsers()),
            catchError((error) => throwError(() => error))
        );
    }
}
