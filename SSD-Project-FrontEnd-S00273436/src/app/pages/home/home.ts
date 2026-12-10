import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { Computer } from '../../data/interfaces/computer-interface';
import { Computer as ComputerComponent } from '../../common-ui/computer/computer';
import { ComputerService } from '../../data/services/computer-service';
import { Observable } from 'rxjs'

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatCardModule, MatIconModule, ComputerComponent],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  private router = inject(Router);
  private computerService = inject(ComputerService);

    featuredComputers$: Observable<Computer[]> | null = null;

    ngOnInit() {
      this.featuredComputers$ = this.computerService.getFeaturedComputers();
    }
  
  features = [
    {
      icon: 'verified_user',
      title: '3-Year Warranty',
      description: 'All computers come with comprehensive warranty coverage'
    },
    {
      icon: 'local_shipping',
      title: 'Free Shipping',
      description: 'Free delivery on orders over $1000'
    },
    {
      icon: 'workspace_premium',
      title: 'Expert Support',
      description: '24/7 technical support from certified professionals'
    },
    {
      icon: 'bolt',
      title: 'Fast Performance',
      description: 'Latest generation components for maximum speed'
    }
  ];

  onNavigate(path: string) {
    this.router.navigate([path]);
  }
}
