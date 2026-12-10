import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { cart, order, product } from '../data-types';
import { ProductService } from '../services/product.service';
import { UserService } from '../services/user.service';
import { HeaderComponent } from './header';

@Component({ standalone: true, template: '' })
class TestProductRouteComponent {}

describe('Header', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;
  const allProducts: product[] = Array.from({ length: 6 }, (_, index) => ({
    id: index + 1,
    name: `Product ${index + 1}`,
    price: 100,
    category: 'test',
    color: 'blue',
    imageUrl: '',
    description: 'Test product',
    quantity: undefined,
    productId: undefined,
  }));

  beforeEach(async () => {
    localStorage.removeItem('user');
    localStorage.removeItem('seller');
    localStorage.removeItem('localCart');

    await TestBed.configureTestingModule({
      imports: [HeaderComponent],
      providers: [
        provideRouter([{ path: 'details/:productId', component: TestProductRouteComponent }]),
        {
          provide: ProductService,
          useValue: {
            cartData: new BehaviorSubject<(product | cart)[]>([]),
            ordersData: new BehaviorSubject<order[]>([]),
            productList: () => of(allProducts),
            searchProduct: (query: string) =>
              of(allProducts.filter((item) => item.name.includes(query))),
          },
        },
        {
          provide: UserService,
          useValue: { isLoggedIn$: new BehaviorSubject<boolean>(false) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows all products when the empty search field is focused', () => {
    const input: HTMLInputElement = fixture.nativeElement.querySelector('.nav-search input');
    input.dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.suggested-search a').length).toBe(
      allProducts.length,
    );
  });

  it('keeps results open while a mouse selection starts on a suggestion', () => {
    const input: HTMLInputElement = fixture.nativeElement.querySelector('.nav-search input');
    input.dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();

    const suggestion: HTMLAnchorElement = fixture.nativeElement.querySelector(
      '.suggested-search a',
    );
    const mouseDown = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    suggestion.dispatchEvent(mouseDown);
    fixture.detectChanges();

    expect(mouseDown.defaultPrevented).toBe(true);
    expect(fixture.nativeElement.querySelector('.suggested-search')).not.toBeNull();
  });

  it('navigates to a suggestion selected with the mouse', async () => {
    component.onSearchFocus('');
    fixture.detectChanges();
    const suggestion: HTMLAnchorElement = fixture.nativeElement.querySelector(
      '.suggested-search a',
    );
    suggestion.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    suggestion.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
    suggestion.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    await fixture.whenStable();

    expect(TestBed.inject(Router).url).toBe('/details/1');
  });

  it('navigates to the active suggestion when Enter is pressed', async () => {
    component.onSearchFocus('');
    fixture.detectChanges();
    component.handleSearchKeydown(
      new KeyboardEvent('keydown', { key: 'ArrowDown', cancelable: true }),
      '',
    );
    component.handleSearchKeydown(
      new KeyboardEvent('keydown', { key: 'Enter', cancelable: true }),
      '',
    );
    await fixture.whenStable();

    expect(TestBed.inject(Router).url).toBe('/details/1');
  });

  it('closes search results when clicking outside the search field', () => {
    const input: HTMLInputElement = fixture.nativeElement.querySelector('.nav-search input');
    input.dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();

    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.suggested-search')).toBeNull();
  });
});
