import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { cart, priceSummary } from '../data-types';
import { ProductService } from '../services/product.service';
import { Router } from '@angular/router';
import { filter, take } from 'rxjs';

@Component({
  imports: [RouterLink, FormsModule],
  selector: 'app-cart-page',
  styleUrl: './cart-page.css',
  templateUrl: './cart-page.html',
})
export class CartPageComponent implements OnInit {
  cartData: cart[] | undefined;
  priceSummary: priceSummary = { price: 0, discount: 0, tax: 0, delivery: 0, total: 0 };
  showCheckout = false;
  ordering = false;
  orderMsg: string | undefined;
  quantityError: string | undefined;
  updatingCartIds = new Set<number>();

  constructor(
    private product: ProductService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    const userStore = localStorage.getItem('user');
    if (!userStore) {
      this.router.navigate(['/user-auth']);
      return;
    }
    const userId = JSON.parse(userStore).id;
    this.product.getCartList(userId);
    this.product.cartData.subscribe((result) => {
      if (!result.length) return;
      this.updateCartSummary(result as unknown as cart[]);
    });
  }

  removeToCart(cartId: number | undefined) {
    cartId && this.cartData &&
      this.product.removeToCart(cartId).subscribe(() => {
        const userStore = localStorage.getItem('user');
        if (userStore) this.product.getCartList(JSON.parse(userStore).id);
      });
  }

  changeQuantity(item: cart, change: -1 | 1) {
    const cartId = item.id;
    const quantity = (item.quantity ?? 1) + change;
    if (
      cartId === undefined ||
      this.ordering ||
      this.updatingCartIds.has(cartId) ||
      quantity < 1 ||
      quantity > 20
    ) {
      return;
    }

    this.quantityError = undefined;
    this.updatingCartIds.add(cartId);
    this.product.updateCartQuantity(cartId, quantity).subscribe({
      next: () => {
        this.updatingCartIds.delete(cartId);
        const updatedCart = (this.cartData ?? []).map((cartItem) =>
          cartItem.id === cartId ? { ...cartItem, quantity } : cartItem,
        );
        this.product.cartData.next(updatedCart);
      },
      error: () => {
        this.updatingCartIds.delete(cartId);
        this.quantityError = 'Unable to update quantity. Please try again.';
        this.cdr.detectChanges();
      },
    });
  }

  private updateCartSummary(items: cart[]) {
    this.cartData = items;
    const price = items.reduce(
      (total, item) => total + Number(item.price) * (item.quantity ?? 1),
      0,
    );
    this.priceSummary.price = price;
    this.priceSummary.discount = price / 10;
    this.priceSummary.tax = price / 10;
    this.priceSummary.delivery = 100;
    this.priceSummary.total = price + price / 10 + 100 - price / 10;
    this.cdr.detectChanges();
  }

  checkout() {
    this.showCheckout = true;
  }

  orderNow(data: { email: string; address: string; contact: string }) {
    if (this.ordering) return;
    const userStore = localStorage.getItem('user');
    if (!userStore || !this.priceSummary.total) return;

    this.ordering = true;
    const userId = JSON.parse(userStore).id;
    const items = this.cartData?.map((item) => ({
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      imageUrl: item.imageUrl,
    }));
    const orderData = {
      ...data,
      totalPrice: this.priceSummary.total,
      userId,
      id: undefined,
      items,
    };

    this.product.orderNow(orderData).subscribe((result) => {
      if (result) {
        this.cartData?.forEach((item) => {
          item.id && this.product.removeToCart(item.id).subscribe();
        });
        this.product.cartData.next([]);
        this.orderMsg = 'Your order has been placed!';
        this.cdr.detectChanges();
      }
      this.ordering = false;
    });
  }
}
