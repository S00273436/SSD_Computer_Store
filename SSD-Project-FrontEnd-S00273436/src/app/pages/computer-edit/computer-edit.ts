import { Component, inject, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ComputerService } from '../../data/services/computer-service';
import { Computer } from '../../data/interfaces/computer-interface';

@Component({
  selector: 'app-computer-edit',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatCardModule,
    MatIconModule,
    MatSnackBarModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './computer-edit.html',
  styleUrl: './computer-edit.scss',
})
export class ComputerEdit implements OnInit {
  private fb = inject(FormBuilder);
  private computerService = inject(ComputerService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private snackBar = inject(MatSnackBar);
  private location = inject(Location);

  computerId: string | null = null;
  isLoading = true;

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

  ngOnInit() {
    this.computerId = this.route.snapshot.paramMap.get('id');
    if (this.computerId) {
      this.loadComputer(this.computerId);
    } else {
      this.snackBar.open('Invalid Computer ID', 'Close', { duration: 3000 });
      this.router.navigate(['/catalog']);
    }
  }

  loadComputer(id: string) {
    this.isLoading = true;
    this.computerService.getComputerById(id as any).subscribe({
      next: (computer) => {
        this.computerForm.patchValue({
          ...computer,
          // Extract the first image URL string from the array for the form input
          imageUrl: computer.imageUrl && computer.imageUrl.length > 0 ? computer.imageUrl[0] : ''
        });
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.snackBar.open('Failed to load computer details', 'Close', { duration: 3000 });
        this.router.navigate(['/catalog']);
      }
    });
  }

  onSubmit() {
    if (this.computerForm.valid && this.computerId) {
      const formValue = this.computerForm.value;

      // Map form value to Computer interface
      const updatedComputer: Computer = {
        ...formValue,
        _id: this.computerId,
        imageUrl: [formValue.imageUrl], // Convert single URL string back to array
        // Preserve other fields if necessary, or let backend handle partial updates
      };

      this.computerService.updateComputer(this.computerId, updatedComputer).subscribe({
        next: () => {
          this.snackBar.open('Computer updated successfully!', 'Close', { duration: 3000 });
          this.router.navigate(['/computer-details', this.computerId]);
        },
        error: (err) => {
          console.error(err);
          this.snackBar.open('Failed to update computer.', 'Close', { duration: 3000 });
        }
      });
    }
  }

  goBack() {
    this.location.back();
  }
}