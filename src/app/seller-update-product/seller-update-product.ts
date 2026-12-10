import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../services/product.service';
import { product } from '../data-types';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  imports: [FormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
  selector: 'app-seller-update-product',
  styleUrl: './seller-update-product.css',
  templateUrl: './seller-update-product.html',
})
export class SellerUpdateProductComponent implements OnInit {
  productData: undefined | product;
  messageSuccess: boolean = false;
  updateProductMessage: string | undefined;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private product: ProductService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const productId = this.route.snapshot.paramMap.get('id');
    productId && this.product.getProduct(productId).subscribe((data) => {
      this.productData = data;
      this.cdr.detectChanges();
    });
  }

  clearMessage() {
    this.updateProductMessage = undefined;
  }

  submit(data: any) {
    if (this.productData) {
      data.id = this.productData.id;
    }
    this.product.updateProduct(data).subscribe({
      next: (result) => {
        this.messageSuccess = true;
        this.updateProductMessage = 'Product updated successfully!';
        this.cdr.detectChanges();
        setTimeout(() => this.router.navigate(['/seller-home']), 3000);
      },
      error: () => {
        this.messageSuccess = false;
        this.updateProductMessage = 'Update failed. Please try again.';
        this.cdr.detectChanges();
      }
    });
  }
}
