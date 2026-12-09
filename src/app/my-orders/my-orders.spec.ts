import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MyOders } from './my-orders';

describe('MyOders', () => {
  let component: MyOders;
  let fixture: ComponentFixture<MyOders>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyOders],
    }).compileComponents();

    fixture = TestBed.createComponent(MyOders);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
