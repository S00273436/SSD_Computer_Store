import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../data/services/auth-service';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatCardModule,
        MatInputModule,
        MatButtonModule,
        MatIconModule,
        MatSnackBarModule
    ],
    templateUrl: './login.html',
    styleUrl: './login.scss',
})
export class Login {
    private fb = inject(FormBuilder);
    private router = inject(Router);
    private authService = inject(AuthService);
    private snackBar = inject(MatSnackBar);

    loginForm = this.fb.group
    ({
        email: ['', [Validators.required, Validators.email]],
        password: ['', Validators.required]
    });

    onSubmit() {
        if (this.loginForm.valid) {
            console.log('Login data:', this.loginForm.value);
            
            this.authService.login(this.loginForm.value.email!, this.loginForm.value.password!)
                .subscribe({
                    next: (response) => {
                        console.log('Login successful:', response);
                        // this.router.navigate(['/']); // Navigate to home page on success
                    },
                    error: (error) => {
                        this.snackBar.open('Login failed. Please check your credentials and try again.', 'Close', { duration: 3000 });
                        console.error('Login error:', error);
                    }
                });
        }
    }

    onNavigateToRegister() {
        this.router.navigate(['/register']);
    }
}
