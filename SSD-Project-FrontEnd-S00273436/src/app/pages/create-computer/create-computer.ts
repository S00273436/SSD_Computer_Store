import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { ComputerService } from '../../data/services/computer-service';
import { Computer } from '../../data/interfaces/computer-interface';

@Component({
  selector: 'app-create-computer',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatCardModule,
    MatIconModule,
    MatSnackBarModule
  ],
  templateUrl: './create-computer.html',
  styleUrl: './create-computer.scss',
})
export class CreateComputer {
  private fb = inject(FormBuilder);
  private computerService = inject(ComputerService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  computerForm: FormGroup = this.fb.group({
    name: ['', Validators.required],
    description: ['', Validators.required],
    category: ['', Validators.required],
    price: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    imageUrl: ['', Validators.required],
    cpu: ['', Validators.required],
    gpu: ['', Validators.required],
    ram: ['', Validators.required],
    storage: ['', Validators.required],
    os: ['', Validators.required],
    weight: ['', Validators.required],
    dimensions: ['', Validators.required],
  });

  categories = ['Gaming', 'Workstation', 'Laptop', 'Desktop', 'Ultrabook'];

  onSubmit() {
    if (this.computerForm.valid) {
      const formValue = this.computerForm.value;
      
      // Map form value to Computer interface
      const newComputer: Computer = {
        ...formValue,
        id: crypto.randomUUID(), // Generate ID for mock backend
        imageUrl: [formValue.imageUrl], // Convert single URL string to array
        rating: 0 // Default rating
      };

      this.computerService.createComputer(newComputer).subscribe({
        next: () => {
          this.snackBar.open('Computer created successfully!', 'Close', { duration: 3000 });
          this.router.navigate(['/catalog']);
        },
        error: (err) => {
          console.error(err);
          this.snackBar.open('Failed to create computer.', 'Close', { duration: 3000 });
        }
      });
    }
  }
}