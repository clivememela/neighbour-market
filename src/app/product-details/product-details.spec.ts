import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { cart, product } from '../data-types';
import { ProductService } from '../services/product.service';
import { ProductDetailsComponent } from './product-details';

describe('ProductDetailsComponent', () => {
  let component: ProductDetailsComponent;
  let fixture: ComponentFixture<ProductDetailsComponent>;
  let cartData: BehaviorSubject<(product | cart)[]>;
  let updatedQuantity: { cartId: number; quantity: number } | undefined;

  const productItem: product = {
    id: 5,
    name: 'Test item',
    price: 100,
    category: 'test',
    color: 'blue',
    imageUrl: '',
    description: 'Test description',
    quantity: undefined,
    productId: undefined,
  };
  const cartItem: cart = {
    ...productItem,
    id: 12,
    productId: productItem.id,
    userId: 1,
    quantity: 2,
  };

  beforeEach(async () => {
    localStorage.setItem('user', JSON.stringify({ id: 1 }));
    cartData = new BehaviorSubject<(product | cart)[]>([]);
    updatedQuantity = undefined;

    await TestBed.configureTestingModule({
      imports: [ProductDetailsComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of(convertToParamMap({ productId: String(productItem.id) })) },
        },
        {
          provide: ProductService,
          useValue: {
            cartData,
            getProduct: () => of(productItem),
            getCartList: () => cartData.next([cartItem]),
            updateCartQuantity: (cartId: number, quantity: number) => {
              updatedQuantity = { cartId, quantity };
              return of({ ...cartItem, quantity });
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    localStorage.removeItem('user');
  });

  it('updates the cart quantity when changing it on the details page', () => {
    expect(component.removeFromCart).toBe(true);
    expect(component.productQuantity).toBe(2);

    component.handleQuantity('plus');

    expect(updatedQuantity).toEqual({ cartId: cartItem.id, quantity: 3 });
    expect(component.productQuantity).toBe(3);
    expect(component.cartData?.quantity).toBe(3);
    expect(fixture.nativeElement.textContent).toContain('Total price: R300');
  });
});
