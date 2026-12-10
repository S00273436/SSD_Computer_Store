import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { CartService } from './cart-service';

@Injectable({
    providedIn: 'root',
})
export class StripeService {
    private http: HttpClient = inject(HttpClient);
    private readonly cartService = inject(CartService);

    private readonly ckeckoutUrl = `${environment.apiUrl}auth/checkout`;

    checkout(cartItems: any[]) {
        return this.http.post<{ url: string }>(this.ckeckoutUrl, 
            { 
                items: cartItems, 
                cartUrl: window.location.href,
                mainPageUrl: window.location.origin
            }).subscribe(
            (res) => {
                console.log('Checkout URL:', res.url);
                window.location.href = res.url;
            },
            (error) => {
                console.error('Error during checkout:', error);
                alert('An error occurred during checkout. Please try again.');
            }
        )
    }
}
