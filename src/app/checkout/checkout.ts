import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { cart } from '../data-types';
import { ProductService } from '../services/product.service';
import { Router } from '@angular/router';
import { filter, take } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  imports: [FormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
  selector: 'app-checkout',
  styleUrl: './checkout.css',
  templateUrl: './checkout.html',
})
export class CheckoutComponent implements OnInit {
  totalPrice: number | undefined;
  cartData: cart[] | undefined;
  orderMsg: string | undefined;
  ordering = false;

  constructor(
    private productService: ProductService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    const userStore = localStorage.getItem('user');
    if (!userStore) {
      this.router.navigate(['/user-auth']);
      return;
    }
    const userId = JSON.parse(userStore).id;
    this.productService.getCartList(userId);

    this.productService.cartData
      .pipe(
        filter((result) => result.length > 0),
        take(1),
      )
      .subscribe((result) => {
        this.cartData = result as unknown as cart[];
        let price = 0;
        result.forEach((item: any) => {
          if (item.quantity) price = price + +item.price * +item.quantity;
        });
        this.totalPrice = price + price / 10 + 100 - price / 10;
      });
  }

  orderNow(data: { email: string; address: string; contact: string }) {
    if (this.ordering) return;

    let userStore = localStorage.getItem('user');

    if (!userStore || !this.totalPrice) return;

    this.ordering = true;

    let userId = JSON.parse(userStore).id;

    let orderData = {
      ...data,
      totalPrice: this.totalPrice,
      userId,
      id: undefined,
    };

    this.cartData?.forEach((item) => {
      setTimeout(() => {
        item.id && this.productService.deleteCartItems(item.id);
      }, 700);
    });

    this.productService.orderNow(orderData).subscribe((result) => {
      if (result) {
        this.orderMsg = 'Your order has been placed';
        this.productService.cartData.next([]);
        setTimeout(() => {
          this.orderMsg = undefined;
          this.router.navigate(['/my-orders']);
        }, 4000);
      }
      this.ordering = false;
    });
  }
}
