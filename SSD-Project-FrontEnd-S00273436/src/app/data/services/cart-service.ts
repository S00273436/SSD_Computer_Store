import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Computer } from '../interfaces/computer-interface';

@Injectable({
    providedIn: 'root',
})
export class CartService {
    private readonly storageKey = 'cartItems';
    private cartItemsSubject = new BehaviorSubject<any[]>(this.getCartFromStorage());
    readonly cartItems$ = this.cartItemsSubject.asObservable();

    private getCartFromStorage(): any[] {
        const data = localStorage.getItem(this.storageKey);
        return data ? JSON.parse(data) : [];
    }

    private updateStorage(items: any[]): void {
        localStorage.setItem(this.storageKey, JSON.stringify(items));
        this.cartItemsSubject.next(items);
    }

    addToCart(computer: Computer): void {
        const items = this.getCartFromStorage();
        const idx = items.findIndex((item: any) => item._id === computer._id);
        if (idx > -1) {
            items[idx].quantity += 1;
        } else {
            items.push({ ...computer, quantity: 1 });
        }
        this.updateStorage(items);
    }

    getCartItems(): any[] {
        return this.getCartFromStorage();
    }

    getCartItemsObservable() {
        return this.cartItems$;
    }

    clearCart(): void {
        this.updateStorage([]);
    }

    getTotalPrice(): number {
        return this.getCartFromStorage().reduce((total, item) => total + (item.price || 0) * (item.quantity || 1), 0);
    }

    removeFromCart(computerId: string): void {
        const items = this.getCartFromStorage().filter((item: any) => item._id !== computerId);
        this.updateStorage(items);
    }

    removeAllFromCart(): void {
        this.updateStorage([]);
    }
}
