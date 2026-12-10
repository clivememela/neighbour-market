import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  HostListener,
  OnInit,
  PLATFORM_ID,
  inject,
} from '@angular/core';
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
import { MatListModule } from '@angular/material/list';

@Component({
  standalone: true,
  imports: [
    RouterLink,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatListModule,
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
  activeSuggestionIndex = -1;
  cartItems = 0;
  ordersCount = 0;
  private platformId = inject(PLATFORM_ID);

  constructor(
    private router: Router,
    private product: ProductService,
    private userService: UserService,
    private cdr: ChangeDetectorRef,
    private hostElement: ElementRef<HTMLElement>,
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
        this.product.orderList().subscribe();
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

    this.product.ordersData.subscribe((orders) => {
      this.ordersCount = orders.length;
      this.cdr.detectChanges();
    });

    this.userService.isLoggedIn$.subscribe(() => this.updateMenu());

    if (!isPlatformBrowser(this.platformId)) return;

    const cartData = localStorage.getItem('localCart');
    if (cartData) this.cartItems = JSON.parse(cartData).length;

    this.router.events.subscribe((value: any) => {
      if (value.url) {
        this.hideSearch();
        this.updateMenu();
      }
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
    if (['Enter', 'ArrowDown', 'ArrowUp', 'Escape', 'Tab'].includes(query.key)) return;
    const element = query.target as HTMLInputElement;
    this.loadSearchResults(element.value);
  }

  handleSearchKeydown(event: KeyboardEvent, query: string): void {
    const results = this.searchResult ?? [];
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (!results.length) return;
      event.preventDefault();
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      const currentIndex = this.activeSuggestionIndex;
      this.activeSuggestionIndex =
        currentIndex === -1
          ? direction === 1
            ? 0
            : results.length - 1
          : (currentIndex + direction + results.length) % results.length;
      this.cdr.detectChanges();
      return;
    }

    if (event.key === 'Escape') {
      this.hideSearch();
      return;
    }

    if (event.key === 'Enter') {
      const selectedItem = results[this.activeSuggestionIndex];
      if (selectedItem) {
        event.preventDefault();
        this.selectSuggestion(selectedItem);
      } else {
        this.submitSearch(query);
      }
    }
  }

  setActiveSuggestion(index: number): void {
    this.activeSuggestionIndex = index;
  }

  selectSuggestion(item: product): void {
    this.hideSearch();
    this.router.navigate(['/details', item.id]);
  }

  onSearchFocus(query: string): void {
    this.loadSearchResults(query);
  }

  private loadSearchResults(query: string): void {
    const trimmedQuery = query.trim();
    this.activeSuggestionIndex = -1;
    const request = trimmedQuery
      ? this.product.searchProduct(trimmedQuery)
      : this.product.productList();

    request.subscribe({
      next: (result) => {
        this.searchResult = trimmedQuery ? result.slice(0, 5) : result;
        this.cdr.detectChanges();
      },
      error: (error: unknown) => {
        console.error('Unable to load product search results', error);
        this.searchResult = undefined;
        this.cdr.detectChanges();
      },
    });
  }

  hideSearch() {
    this.searchResult = undefined;
    this.activeSuggestionIndex = -1;
  }

  @HostListener('document:click', ['$event'])
  closeSearchOnOutsideClick(event: MouseEvent): void {
    const searchContainer = this.hostElement.nativeElement.querySelector('.nav-search');
    if (!searchContainer?.contains(event.target as Node)) {
      this.hideSearch();
    }
  }

  hideSearchAfterBlur() {
    setTimeout(() => this.hideSearch(), 150);
  }

  submitSearch(val: string) {
    if (!val.trim()) return;
    this.hideSearch();
    this.router.navigate([`/search/${val.trim()}`]);
  }

  get activeSuggestionId(): string | null {
    const activeItem = this.searchResult?.[this.activeSuggestionIndex];
    return activeItem ? `product-suggestion-${activeItem.id}` : null;
  }
}
