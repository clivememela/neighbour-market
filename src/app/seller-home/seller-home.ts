import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ProductService } from '../services/product.service';
import { product } from '../data-types';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';

@Component({
  imports: [MatIconModule, RouterLink, MatCardModule, MatButtonModule],
  selector: 'app-seller-home',
  styleUrl: './seller-home.css',
  templateUrl: './seller-home.html',
})
export class SellerHomeComponent implements OnInit {
  productList: product[] = [];
  productMessage: undefined | string;

  constructor(
    private product: ProductService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.list();
  }

  deleteProduct(id: number) {
    this.product.deleteProduct(id).subscribe((result) => {
      if (result) {
        this.productMessage = 'Product deleted';
        this.list();
      }
    });
    setTimeout(() => {
      this.productMessage = undefined;
    }, 3000);
  }

  list() {
    console.log('list() called');
    this.product.productList().subscribe({
      next: (result) => {
        console.log('productList result:', result);
        this.productList = [...(result ?? [])];
        this.cdr.detectChanges();
      },
      error: (err) => console.error('productList error:', err),
    });
  }
}
