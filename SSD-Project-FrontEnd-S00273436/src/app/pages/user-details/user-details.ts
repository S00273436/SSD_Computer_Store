import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../data/services/auth-service';
import { Router } from '@angular/router';

@Component({
    selector: 'app-user-details',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatDividerModule
    ],
    templateUrl: './user-details.html',
    styleUrl: './user-details.scss'
})
export class UserDetails {
    private authService = inject(AuthService);
    private router = inject(Router);

    user$ = this.authService.currentUser$;

    logout() {
        this.authService.logout();
        this.router.navigate(['/login']);
    }
}
