import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../data/services/auth-service';

@Component({
    selector: 'app-register',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatCardModule,
        MatInputModule,
        MatButtonModule,
        MatIconModule,
        MatSelectModule,
        MatSnackBarModule
    ],
    templateUrl: './register.html',
    styleUrl: './register.scss',
})
export class Register {
    private fb = inject(FormBuilder);
    private router = inject(Router);
    private snackBar = inject(MatSnackBar);
    private authService = inject(AuthService);

    registerForm = this.fb.group({
        name: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(6)]]
    });

    onSubmit() {
        if (this.registerForm.valid) {
            console.log('Register data:', this.registerForm.value);
            this.authService.register(this.registerForm.value.name!, this.registerForm.value.email!, this.registerForm.value.password!).subscribe({
                next: () => {
                    this.snackBar.open('Account created successfully!', 'Close', { duration: 3000 });
                    this.router.navigate(['/login']);
                },
                error: (error) => {
                    this.snackBar.open('Registration failed. Please try again.', 'Close', { duration: 3000 });
                }
            });
        }
    }

    onNavigateToLogin() {
        this.router.navigate(['/login']);
    }
}
