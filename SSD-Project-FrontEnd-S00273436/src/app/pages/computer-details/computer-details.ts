import { Component, inject, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { map, Observable, switchMap } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ComputerService } from '../../data/services/computer-service';
import { Computer } from '../../data/interfaces/computer-interface';
import { AuthService } from '../../data/services/auth-service';
import { CartService } from '../../data/services/cart-service';

@Component({
  selector: 'app-computer-details',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatDividerModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  templateUrl: './computer-details.html',
  styleUrl: './computer-details.scss',
})
export class ComputerDetails implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private computerService = inject(ComputerService);
  private location = inject(Location);
  private snackBar = inject(MatSnackBar);
  private authService = inject(AuthService);
  private cartService = inject(CartService);

  computer$: Observable<Computer> | undefined;
  isAdmin$: Observable<boolean> = this.authService.currentUser$.pipe(map(user => user?.role === 'admin'));

  ngOnInit() {
    this.computer$ = this.route.paramMap.pipe(
      switchMap(params => {
        const id = params.get('id');
        return this.computerService.getComputerById(id as any);
      })
    );
  }

  goBack() {
    this.location.back();
  }

  addToCart(computer: Computer) {
    this.cartService.addToCart(computer);
    this.snackBar.open(`${computer.name} added to cart`, 'Close', { duration: 3000 });
  }

  updateComputer(id: string) {
    this.router.navigate(['/computer-edit', id]);
  }

  deleteComputer(id: string) {
    if (confirm('Are you sure you want to delete this computer? This action cannot be undone.')) {
      this.computerService.deleteComputer(id as any).subscribe({
        next: () => {
          this.snackBar.open('Computer deleted successfully', 'Close', { duration: 3000 });
          this.router.navigate(['/catalog']);
        },
        error: (err) => {
          console.error(err);
          this.snackBar.open('Failed to delete computer', 'Close', { duration: 3000 });
        }
      });
    }
  }
}