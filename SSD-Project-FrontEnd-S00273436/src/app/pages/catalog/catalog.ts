import { Component, inject } from '@angular/core';
import { ComputerService } from '../../data/services/computer-service';
import { Computer } from '../../data/interfaces/computer-interface';
import { map, Observable } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { Computer as ComputerComponent } from '../../common-ui/computer/computer';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../data/services/auth-service';


@Component({
  selector: 'app-catalog',
  imports: [CommonModule, MatButtonModule, MatCardModule, MatIconModule, ComputerComponent],
  templateUrl: './catalog.html',
  styleUrl: './catalog.scss',
})
export class Catalog {
  private computerService = inject(ComputerService);
  private router = inject(Router);
  private authService = inject(AuthService);
  
  computers$: Observable<Computer[]> = this.computerService.getAllComputers();
  isAdmin$: Observable<boolean> = this.authService.currentUser$.pipe(map(user => user?.role === 'admin'));

  onNavigate(path:string) {
    this.router.navigate([path]);
  }
}
