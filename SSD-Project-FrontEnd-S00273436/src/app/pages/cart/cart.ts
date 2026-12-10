import { Component, inject } from '@angular/core';
import { CartService } from '../../data/services/cart-service';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { StripeService } from '../../data/services/stripe-service';

@Component({
    selector: 'app-cart',
    imports: [CommonModule, MatIconModule, MatButtonModule],
    templateUrl: './cart.html',
    styleUrl: './cart.scss',
})

export class Cart {
    private readonly cartService = inject(CartService);
    private readonly stripeService = inject(StripeService);
    cartItems: any[] = [];
    total = 0;

    constructor() {
        this.cartService.getCartItemsObservable().subscribe(items => {
            this.cartItems = items;
            this.total = this.cartItems.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 1), 0);
        });
    }

    removeFromCart(id: string) {
        this.cartService.removeFromCart(id);
    }

    checkout() {
        // Implement checkout logic or navigation
        this.stripeService.checkout(this.cartItems);
    }

    trackByItem(index: number, item: any) {
        return item._id;
    }
}
