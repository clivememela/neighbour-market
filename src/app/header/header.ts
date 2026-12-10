import { ChangeDetectorRef, Component, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { product } from '../data-types';
import { ProductService } from '../services/product.service';
import { UserService } from '../services/user.service';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  standalone: true,
  imports: [
    RouterLink,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class HeaderComponent implements OnInit {
  menuType: string = 'default';
  sellerName: string = '';
  userName: string = '';
  searchResult: undefined | product[];
  cartItems = 0;
  private platformId = inject(PLATFORM_ID);

  constructor(
    private router: Router,
    private product: ProductService,
    private userService: UserService,
    private cdr: ChangeDetectorRef,
  ) {}

  private updateMenu() {
    if (!isPlatformBrowser(this.platformId)) return;

    if (localStorage.getItem('seller')) {
      const sellerData = JSON.parse(localStorage.getItem('seller')!);
      this.sellerName = sellerData.name;
      this.menuType = 'seller';
    } else if (localStorage.getItem('user')) {
      const userData = JSON.parse(localStorage.getItem('user')!);
      this.userName = userData.name;
      if (this.menuType !== 'user') {
        this.product.getCartList(userData.id);
      }
      this.menuType = 'user';
    } else {
      this.menuType = 'default';
    }
    this.cdr.detectChanges();
  }

  ngOnInit(): void {
    this.product.cartData.subscribe((items) => {
      this.cartItems = items.length;
      this.cdr.detectChanges();
    });

    this.userService.isLoggedIn$.subscribe(() => this.updateMenu());

    if (!isPlatformBrowser(this.platformId)) return;

    const cartData = localStorage.getItem('localCart');
    if (cartData) this.cartItems = JSON.parse(cartData).length;

    this.router.events.subscribe((value: any) => {
      if (value.url) this.updateMenu();
    });
  }

  logout() {
    localStorage.removeItem('seller');
    this.router.navigate(['']);
  }

  userLogout() {
    localStorage.removeItem('user');
    this.router.navigate(['/user-auth']);
    this.product.cartData.next([]);
  }

  searchProduct(query: KeyboardEvent) {
    if (query.key === 'Enter') return;
    const element = query.target as HTMLInputElement;
    this.product.searchProduct(element.value).subscribe((result) => {
      this.searchResult = result.slice(0, 5);
    });
  }

  hideSearch() {
    this.searchResult = undefined;
  }

  hideSearchAfterBlur() {
    setTimeout(() => this.hideSearch(), 150);
  }

  submitSearch(val: string) {
    if (!val.trim()) return;
    this.hideSearch();
    this.router.navigate([`/search/${val.trim()}`]);
  }
}
