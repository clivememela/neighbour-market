import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SellerAddProductComponent } from './seller-add-product';

describe('SellerAddProductComponent', () => {
  let component: SellerAddProductComponent;
  let fixture: ComponentFixture<SellerAddProductComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SellerAddProductComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SellerAddProductComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
