import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { cart, product } from '../data-types';
import { ProductService } from '../services/product.service';
import { CartPageComponent } from './cart-page';

describe('CartPage', () => {
  let component: CartPageComponent;
  let fixture: ComponentFixture<CartPageComponent>;
  let cartData: BehaviorSubject<(product | cart)[]>;

  beforeEach(async () => {
    localStorage.setItem('user', JSON.stringify({ id: 1 }));
    cartData = new BehaviorSubject<(product | cart)[]>([]);

    await TestBed.configureTestingModule({
      imports: [CartPageComponent],
      providers: [
        {
          provide: ProductService,
          useValue: {
            cartData,
            getCartList: () => undefined,
          },
        },
        provideRouter([]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CartPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    localStorage.removeItem('user');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('clears the cart when the final item is removed', () => {
    const item: cart = {
      name: 'Test item',
      price: 100,
      category: 'test',
      color: 'blue',
      imageUrl: '',
      description: '',
      id: 7,
      quantity: 1,
      productId: 1,
      userId: 1,
    };

    cartData.next([item]);
    cartData.next([]);

    expect(component.cartData).toEqual([]);
    expect(component.priceSummary).toEqual({
      price: 0,
      discount: 0,
      tax: 0,
      delivery: 0,
      total: 0,
    });
  });

  it('shows full item details including its description when clicked in the cart', () => {
    cartData.next([
      {
        name: 'Test item',
        price: 100,
        category: 'test',
        color: 'blue',
        imageUrl: '',
        description: 'Full item description',
        id: 7,
        quantity: 2,
        productId: 1,
        userId: 1,
      },
    ]);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Subtotal: R200');

    fixture.nativeElement.querySelector('.item-image-button').click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Full item description');
    expect(fixture.nativeElement.textContent).toContain('Subtotal: R200');

    fixture.nativeElement.querySelector('.cart-item-modal-close').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.cart-item-modal')).toBeNull();
  });
});
