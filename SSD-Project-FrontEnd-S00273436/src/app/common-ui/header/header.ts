import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../data/services/auth-service';
import { UserInterface } from '../../data/interfaces/user-interface';
import { map } from 'rxjs';
import { CartService } from '../../data/services/cart-service';


@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatBadgeModule,
    MatDividerModule
  ],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  private router = inject(Router);
  private authService = inject(AuthService);
  private cartService = inject(CartService);

  cartCount = signal(0);

  constructor() {
    this.cartService.getCartItemsObservable().subscribe(items => {
      const count = items.reduce((sum, item) => sum + (item.quantity || 1), 0);
      this.cartCount.set(count);
    });
  }
  isLoggedIn$ = this.authService.isAuthenticated$; // Change to true to see user menu
  user$ = this.authService.currentUser$;
  isAdmin$ = this.user$.pipe(map((user: UserInterface | null) => (user?.role || '').toLowerCase() === 'admin'));

  onNavigate(path: string) {
    this.router.navigate([path]);
  }

  onLogout() {
    this.authService.logout();
    this.onNavigate('login');
  }
}
