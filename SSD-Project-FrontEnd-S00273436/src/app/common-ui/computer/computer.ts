import { Component , Input} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { Computer as ComputerInterface} from '../../data/interfaces/computer-interface';
import { Router } from '@angular/router';
import { inject } from '@angular/core';

@Component({
  selector: 'app-computer',
  imports: [CommonModule, MatCardModule, MatIconModule, MatButtonModule],
  templateUrl: './computer.html',
  styleUrl: './computer.scss',
})
export class Computer {
  @Input() computer: ComputerInterface | undefined;
  private router = inject(Router);

  onNavigate(path: string) {
      this.router.navigate([path]);
    }
}
