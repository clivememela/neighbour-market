import { ChangeDetectorRef, Component, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NgbCarouselModule } from '@ng-bootstrap/ng-bootstrap';
import { cart, product } from '../data-types';
import { ProductService } from '../services/product.service';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  imports: [NgbCarouselModule, RouterLink, MatCardModule, MatButtonModule, MatIconModule],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class HomeComponent implements OnInit {
  popularProducts: product[] = [];
  trendingProducts: product[] = [];
  cartProductIds = new Set<number>();
  cartItemMap = new Map<number, number>(); // productId -> cartId (for logged-in users)

  private platformId = inject(PLATFORM_ID);

  constructor(
    private productService: ProductService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.productService.popularProducts().subscribe((data) => {
      this.popularProducts = data;
      this.cdr.markForCheck();
    });

    this.productService.trendingProducts().subscribe((data) => {
      this.trendingProducts = data;
      this.syncCartState();
      this.cdr.markForCheck();
    });

    this.productService.cartData.subscribe((items) => {
      this.cartProductIds.clear();
      this.cartItemMap.clear();
      items.forEach((item: any) => {
        const pid = item.productId ?? item.id;
        this.cartProductIds.add(pid);
        if (item.productId) this.cartItemMap.set(item.productId, item.id);
      });
      this.cdr.detectChanges();
    });
  }

  private syncCartState() {
    if (!isPlatformBrowser(this.platformId)) return;
    const user = localStorage.getItem('user');
    if (user) {
      this.productService.getCartList(JSON.parse(user).id);
    } else {
      const local = localStorage.getItem('localCart');
      if (local) {
        const items: product[] = JSON.parse(local);
        items.forEach((i) => this.cartProductIds.add(i.id));
      }
    }
  }

  isInCart(productId: number): boolean {
    return this.cartProductIds.has(productId);
  }

  addToCart(item: product) {
    if (!isPlatformBrowser(this.platformId)) return;
    const user = localStorage.getItem('user');
    if (!user) {
      this.productService.localAddToCart({ ...item, quantity: 1 });
    } else {
      const userId = JSON.parse(user).id;
      const cartData: cart = { ...item, productId: item.id, userId, quantity: 1 };
      delete cartData.id;
      this.productService.addToCart(cartData).subscribe(() => {
        this.productService.getCartList(userId);
      });
    }
  }

  removeFromCart(item: product) {
    if (!isPlatformBrowser(this.platformId)) return;
    const user = localStorage.getItem('user');
    if (!user) {
      this.productService.removeItemFromCart(item.id);
    } else {
      const cartId = this.cartItemMap.get(item.id);
      if (cartId) {
        this.productService.removeToCart(cartId).subscribe(() => {
          this.productService.getCartList(JSON.parse(user).id);
        });
      }
    }
  }
}
