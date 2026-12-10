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
      this.cartData = item[0];
      this.removeFromCart = item.length > 0;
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
          this.removeFromCart = items.some(
            (item) => this.currentProductId === item.id.toString(),
          );
          this.cdr.detectChanges();
        }

        const user = localStorage.getItem('user');
        if (user) {
          this.productService.getCartList(JSON.parse(user).id);
        }
      });
  }

  handleQuantity(val: string) {
    if (this.productQuantity < 20 && val === 'plus') {
      this.productQuantity += 1;
      this.quantityError = undefined;
    } else if (this.productQuantity > 1 && val === 'min') {
      this.productQuantity -= 1;
      this.quantityError = undefined;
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
    this.productQuantity = quantity;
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
