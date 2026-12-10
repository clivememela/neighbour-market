import { Component, OnInit, ChangeDetectorRef, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { cart, product } from '../data-types';
import { ProductService } from '../services/product.service';
import { EMPTY, catchError, distinctUntilChanged, map, switchMap } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';

@Component({
  imports: [MatCardModule, MatButtonModule, MatIconModule, MatDividerModule],
  selector: 'app-product-details',
  styleUrl: './product-details.css',
  templateUrl: './product-details.html',
})
export class ProductDetailsComponent implements OnInit {
  productData: undefined | product;
  errorMessage?: string;
  productQuantity: number = 1;
  quantityError: string | undefined;
  updatingQuantity = false;
  removeFromCart = false;
  cartData: undefined | product | cart;
  private currentProductId: string | undefined;

  private platformId = inject(PLATFORM_ID);

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.productService.cartData.subscribe((result) => {
      if (!this.currentProductId) return;
      const item = result.filter(
        (cartItem) =>
          this.currentProductId === (cartItem.productId ?? cartItem.id)?.toString(),
      );
      const wasInCart = this.removeFromCart;
      this.cartData = item[0];
      this.removeFromCart = item.length > 0;
      if (item[0]) {
        this.productQuantity = item[0].quantity ?? 1;
      } else if (wasInCart) {
        this.productQuantity = 1;
      }
      this.cdr.detectChanges();
    });

    this.route.paramMap
      .pipe(
        map((params) => params.get('productId')),
        distinctUntilChanged(),
        switchMap((productId) => {
          this.currentProductId = productId ?? undefined;
          this.productData = undefined;
          this.cartData = undefined;
          this.removeFromCart = false;
          this.errorMessage = undefined;
          this.quantityError = undefined;

          if (!productId) {
            this.errorMessage = 'Product not found.';
            this.cdr.detectChanges();
            return EMPTY;
          }

          return this.productService.getProduct(productId).pipe(
            catchError(() => {
              this.errorMessage = 'Unable to load product details.';
              this.cdr.detectChanges();
              return EMPTY;
            }),
          );
        }),
      )
      .subscribe((result) => {
        this.productData = result;
        this.cdr.detectChanges();

        if (!isPlatformBrowser(this.platformId)) return;

        const cartData = localStorage.getItem('localCart');
        if (cartData) {
          const items: product[] = JSON.parse(cartData);
          const item = items.find(
            (cartItem) => this.currentProductId === cartItem.id.toString(),
          );
          this.cartData = item;
          this.removeFromCart = !!item;
          this.productQuantity = item?.quantity ?? 1;
          this.cdr.detectChanges();
        }

        const user = localStorage.getItem('user');
        if (user) {
          this.productService.getCartList(JSON.parse(user).id);
        }
      });
  }

  handleQuantity(val: string) {
    if (this.updatingQuantity) return;

    const quantity =
      val === 'plus' && this.productQuantity < 20
        ? this.productQuantity + 1
        : val === 'min' && this.productQuantity > 1
          ? this.productQuantity - 1
          : this.productQuantity;
    if (quantity === this.productQuantity) return;

    this.quantityError = undefined;
    if (this.removeFromCart) {
      this.persistQuantity(quantity);
    } else {
      this.productQuantity = quantity;
    }
  }

  changeQuantityFromInput(value: string, input: HTMLInputElement) {
    const oldQuantity = this.productQuantity;
    const trimmedValue = value.trim();
    const quantity = Number(trimmedValue);

    if (
      !trimmedValue ||
      !/^\d+$/.test(trimmedValue) ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 20
    ) {
      this.quantityError = 'Enter a whole number from 1 to 20.';
      input.value = String(oldQuantity);
      this.cdr.detectChanges();
      return;
    }

    this.quantityError = undefined;
    if (this.removeFromCart) {
      this.persistQuantity(quantity, input);
    } else {
      this.productQuantity = quantity;
    }
  }

  private persistQuantity(quantity: number, input?: HTMLInputElement): void {
    const oldQuantity = this.productQuantity;
    const storedUser = isPlatformBrowser(this.platformId) ? localStorage.getItem('user') : null;

    if (!storedUser) {
      if (!this.productData) return;
      if (!this.productService.updateLocalCartQuantity(this.productData.id, quantity)) {
        this.quantityError = 'Unable to update quantity. Please try again.';
        if (input) input.value = String(oldQuantity);
        this.cdr.detectChanges();
        return;
      }
      this.productQuantity = quantity;
      this.quantityError = undefined;
      return;
    }

    const cartId = this.cartData?.id;
    if (cartId === undefined) {
      this.quantityError = 'Unable to update quantity. Please try again.';
      if (input) input.value = String(oldQuantity);
      this.cdr.detectChanges();
      return;
    }

    this.updatingQuantity = true;
    this.productService.updateCartQuantity(cartId, quantity).subscribe({
      next: (updatedCart) => {
        this.productQuantity = updatedCart.quantity ?? quantity;
        this.cartData = updatedCart;
        this.productService.cartData.next(
          this.productService.cartData.value.map((item) =>
            item.id === cartId ? updatedCart : item,
          ),
        );
        this.quantityError = undefined;
        this.updatingQuantity = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.productQuantity = oldQuantity;
        this.quantityError = 'Unable to update quantity. Please try again.';
        this.updatingQuantity = false;
        if (input) input.value = String(oldQuantity);
        this.cdr.detectChanges();
      },
    });
  }

  addToCart() {
    if (!this.productData || !isPlatformBrowser(this.platformId)) return;

    this.productData.quantity = this.productQuantity;
    const user = localStorage.getItem('user');
    if (!user) {
      this.productService.localAddToCart(this.productData);
      this.removeFromCart = true;
    } else {
      let user = localStorage.getItem('user');
      let userId = user && JSON.parse(user).id;
      let cartData: cart = {
        ...this.productData,
        productId: this.productData.id,
        userId,
      };
      delete cartData.id;
      this.productService.addToCart(cartData).subscribe((result) => {
        if (result) {
          this.cartData = result;
          this.productQuantity = result.quantity ?? this.productQuantity;
          this.productService.getCartList(userId);
          this.removeFromCart = true;
        }
      });
    }
  }

  removeToCart(productId: number) {
    if (!isPlatformBrowser(this.platformId)) return;
    if (!localStorage.getItem('user')) {
      this.productService.removeItemFromCart(productId);
    } else {
      this.cartData?.id !== undefined &&
        this.productService.removeToCart(this.cartData.id).subscribe((result) => {
          let user = localStorage.getItem('user');
          let userId = user && JSON.parse(user).id;
          this.productService.getCartList(userId);
        });
    }
    this.removeFromCart = false;
  }
}
