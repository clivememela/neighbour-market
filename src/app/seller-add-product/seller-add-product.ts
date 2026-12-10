import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { product } from '../data-types';
import { ProductService } from '../services/product.service';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  standalone: true,
  imports: [FormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
  selector: 'app-seller-add-product',
  styleUrl: './seller-add-product.css',
  templateUrl: './seller-add-product.html',
})
export class SellerAddProductComponent implements OnInit {
  addProductMessage: string | undefined;
  messageSuccess: boolean = false;
  private product = inject(ProductService);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {}

  submit(data: product) {
    console.warn("seller add product called");
    this.product.addProduct(data).subscribe({
      next: (result) => {
        console.warn("result", result);
        this.messageSuccess = true;
        this.addProductMessage = "Product successfully added";
        this.cdr.detectChanges();
        setTimeout(() => { this.addProductMessage = undefined; this.cdr.detectChanges(); }, 3000);
      },
      error: (err) => {
        console.warn("error", err);
        this.messageSuccess = false;
        this.addProductMessage = "Product not added, please try again";
        this.cdr.detectChanges();
        setTimeout(() => { this.addProductMessage = undefined; this.cdr.detectChanges(); }, 3000);
      }
    });
  }

}
