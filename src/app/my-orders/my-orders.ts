import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { order } from '../data-types';
import { ProductService } from '../services/product.service';

@Component({
  imports: [RouterLink],
  selector: 'app-my-oders',
  styleUrl: './my-orders.css',
  templateUrl: './my-orders.html',
})
export class MyOrdersComponent implements OnInit {
  orderData: order[] | undefined;
  selectedOrder: order | undefined;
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
  }

  closeModal() {
    this.selectedOrder = undefined;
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
