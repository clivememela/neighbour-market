import { Component, ChangeDetectorRef, Inject, OnInit } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { SellerService } from '../services/seller.service';
import { login, signUp } from '../data-types';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  imports: [FormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
  selector: 'app-seller-auth',
  styleUrl: './seller-auth.css',
  templateUrl: './seller-auth.html',
})
export class SellerAuthComponent implements OnInit {
  showLogin = false;
  authError:String='';

  constructor(
    @Inject(SellerService) private seller: SellerService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.seller.reloadSeller();
  }
  submitted = false;
  passwordMismatch = false;
  showPassword = false;
  showConfirmPassword = false;
  private password = '';
  private confirmPassword = '';

  onPasswordInput(e: Event): void {
    this.password = (e.target as HTMLInputElement).value;
  }

  onConfirmPasswordInput(e: Event): void {
    this.confirmPassword = (e.target as HTMLInputElement).value;
  }

  signUp(data: signUp & { confirmPassword: string }): void {
    this.submitted = true;
    if (!data.name || !data.email || !data.password || !data.confirmPassword) return;
    if (data.password !== data.confirmPassword) {
      this.passwordMismatch = true;
      return;
    }
    this.passwordMismatch = false;
    const { confirmPassword, ...signUpData } = data;
    this.seller.userSignUp(signUpData);
  }

  login(data: login): void {
    this.submitted = true;
    if (!data.email || !data.password) return;
    this.seller.userLogin(data).subscribe((result: any) => {
      if (result && result.body && result.body.length === 1) {
        this.authError = '';
        this.seller.isSellerLoggedIn.next(true);
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem('seller', JSON.stringify(result.body[0]));
        }
        this.router.navigate(['seller-home']);
      } else {
        this.authError = 'Email or password is not correct.';
      }
      this.cdr.detectChanges();
    });
  }
}
