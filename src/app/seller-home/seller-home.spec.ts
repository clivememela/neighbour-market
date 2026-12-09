import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SellerHomeComponent } from './seller-home';

describe('SellerHome', () => {
  let component: SellerHomeComponent;
  let fixture: ComponentFixture<SellerHomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SellerHomeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SellerHomeComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
