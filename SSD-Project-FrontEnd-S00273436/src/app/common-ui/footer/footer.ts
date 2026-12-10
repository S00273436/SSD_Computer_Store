import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [MatButtonModule],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})

export class Footer {
  private router = inject(Router);

  onNavigate(path: string) {
    this.router.navigate([path]);
  }
}