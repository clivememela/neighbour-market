import { Component, Inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { cart, login, product, signUp } from '../data-types';
import { ProductService } from '../services/product.service';
import { UserService } from '../services/user.service';
import { SellerService } from '../services/seller.service';
import { ActivatedRoute, Router } from '@angular/router';
import { take } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

type AccountType = 'user' | 'seller';

@Component({
  imports: [FormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
  selector: 'app-user-auth',
  styleUrl: './user-auth.css',
  templateUrl: './user-auth.html',
})
export class UserAuthComponent implements OnInit {
  accountType: AccountType | null = null;
  showLogin = true;
  authError = '';
  passwordMismatch = false;

  constructor(
    @Inject(UserService) private user: UserService,
    private seller: SellerService,
    private product: ProductService,
    private router: Router,
    private route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    const sellerSignUpRequested =
      this.route.snapshot.queryParamMap.get('role') === 'seller' &&
      this.route.snapshot.queryParamMap.get('mode') === 'signup';
    if (!sellerSignUpRequested) {
      this.user.userAuthReload();
      this.seller.reloadSeller();
    }

    this.route.queryParamMap.subscribe((params) => {
      const role = params.get('role');
      if (role !== 'user' && role !== 'seller') return;

      this.chooseAccount(role);
      if (params.get('mode') === 'signup') this.openSignUp();
    });
  }

  chooseAccount(type: AccountType): void {
    this.accountType = type;
    this.showLogin = true;
    this.authError = '';
    this.passwordMismatch = false;
  }

  chooseAnotherAccount(): void {
    this.accountType = null;
    this.authError = '';
    this.passwordMismatch = false;
  }

  openSignUp(): void {
    this.showLogin = false;
    this.authError = '';
    this.passwordMismatch = false;
  }

  openLogin(): void {
    this.showLogin = true;
    this.authError = '';
    this.passwordMismatch = false;
  }

  signUp(data: signUp & { confirmPassword: string }): void {
    if (!this.accountType) return;
    if (data.password !== data.confirmPassword) {
      this.passwordMismatch = true;
      return;
    }

    this.passwordMismatch = false;
    const { confirmPassword, ...accountData } = data;
    if (this.accountType === 'seller') {
      this.seller.userSignUp(accountData);
      return;
    }

    this.user.userSignUp(accountData);
  }

  login(data: login): void {
    if (this.accountType === 'seller') {
      this.seller.userLogin(data).subscribe((result) => {
        const seller = result.body?.[0];
        if (!seller || result.body?.length !== 1) {
          this.authError = 'Email or password is not correct.';
          return;
        }

        this.authError = '';
        this.seller.isSellerLoggedIn.next(true);
        localStorage.setItem('seller', JSON.stringify(seller));
        this.router.navigate(['seller-home']);
      });
      return;
    }

    this.user.invalidUserAuth.pipe(take(1)).subscribe((invalid) => {
      if (invalid) {
        this.authError = 'Invalid Email or Password';
      } else {
        this.authError = '';
        this.localCartToRemoteCart();
      }
    });
    this.user.userLogin(data);
  }

  localCartToRemoteCart(): void {
    const data = localStorage.getItem('localCart');
    const storedUser = localStorage.getItem('user');
    const userId = storedUser && JSON.parse(storedUser).id;
    if (data) {
      const cartDataList: product[] = JSON.parse(data);

      cartDataList.forEach((item, index) => {
        const cartData: cart = {
          ...item,
          productId: item.id,
          userId,
        };
        delete cartData.id;
        setTimeout(() => {
          this.product.addToCart(cartData).subscribe((result) => {
            if (result) {
              console.warn('data is stored in DB');
            }
          });
        }, 500);
        if (cartDataList.length === index + 1) {
          localStorage.removeItem('localCart');
        }
      });
    }

    setTimeout(() => {
      this.product.getCartList(userId);
    }, 2000);
  }
}
