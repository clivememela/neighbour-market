import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { order } from '../data-types';
import { ProductService } from '../services/product.service';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  imports: [RouterLink, MatCardModule, MatButtonModule, MatIconModule],
  selector: 'app-my-oders',
  styleUrl: './my-orders.css',
  templateUrl: './my-orders.html',
})
export class MyOrdersComponent implements OnInit {
  orderData: order[] | undefined;
  selectedOrder: order | undefined;
  selectedItem: NonNullable<order['items']>[number] | undefined;
  cancelMsg = false;

  constructor(
    private product: ProductService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.getOrderList();
  }

  viewOrder(order: order) {
    this.selectedOrder = order;
    this.selectedItem = undefined;
  }

  closeModal() {
    this.selectedOrder = undefined;
    this.selectedItem = undefined;
  }

  viewItem(item: NonNullable<order['items']>[number]) {
    this.selectedItem = item;
  }

  cancelOrder(orderId: number | undefined) {
    if (!orderId) return;
    this.product.cancelOrder(orderId).subscribe(() => {
      this.selectedOrder = undefined;
      this.getOrderList();
      this.cancelMsg = true;
      this.cdr.detectChanges();
      setTimeout(() => {
        this.cancelMsg = false;
        this.cdr.detectChanges();
      }, 3000);
    });
  }

  getOrderList() {
    this.product.orderList().subscribe((result) => {
      this.orderData = result;
      this.cdr.detectChanges();
    });
  }
}
