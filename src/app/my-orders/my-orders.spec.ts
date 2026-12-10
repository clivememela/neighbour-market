import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { order } from '../data-types';
import { ProductService } from '../services/product.service';
import { MyOrdersComponent } from './my-orders';

const testItem = {
  name: 'Test item',
  description: 'Test description',
  price: 40,
  quantity: 3,
  imageUrl: '',
};
const testOrder: order = {
  id: 1,
  email: 'test@example.com',
  address: 'Test address',
  contact: '+123456789',
  totalPrice: 120,
  userId: '1',
  items: [testItem],
};

describe('MyOrdersComponent', () => {
  let component: MyOrdersComponent;
  let fixture: ComponentFixture<MyOrdersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyOrdersComponent],
      providers: [
        provideRouter([]),
        {
          provide: ProductService,
          useValue: {
            orderList: () => of([testOrder]),
            cancelOrder: () => of(undefined),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MyOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows each ordered item subtotal in the order modal', () => {
    fixture.nativeElement.querySelector('.view-link').click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Subtotal: R120');

    fixture.nativeElement.querySelector('.modal-item .item-image-button').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Subtotal: R120');
  });
});
