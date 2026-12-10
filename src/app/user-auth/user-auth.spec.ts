import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EventEmitter } from '@angular/core';
import { provideRouter } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { UserAuthComponent } from './user-auth';
import { UserService } from '../services/user.service';
import { SellerService } from '../services/seller.service';
import { ProductService } from '../services/product.service';

describe('UserAuthComponent', () => {
  let component: UserAuthComponent;
  let fixture: ComponentFixture<UserAuthComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserAuthComponent],
      providers: [
        provideRouter([]),
        {
          provide: UserService,
          useValue: {
            userAuthReload: () => {},
            invalidUserAuth: new EventEmitter<boolean>(),
            userLogin: () => {},
            userSignUp: () => {},
          },
        },
        {
          provide: SellerService,
          useValue: {
            reloadSeller: () => {},
            userLogin: () => of({ body: [] }),
            userSignUp: () => {},
            isSellerLoggedIn: new BehaviorSubject<boolean>(false),
          },
        },
        {
          provide: ProductService,
          useValue: {
            addToCart: () => of(true),
            getCartList: () => {},
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UserAuthComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should show a choice between user and seller accounts', () => {
    expect(fixture.nativeElement.textContent).toContain('Continue as User');
    expect(fixture.nativeElement.textContent).toContain('Continue as Seller');
  });

  it('should show login and sign-up for the selected account type', () => {
    const sellerButton = fixture.nativeElement.querySelector('.account-choice button:nth-of-type(2)');
    sellerButton.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Seller Login');

    fixture.nativeElement.querySelector('.auth-switch button').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Seller Sign-up');
  });
});
