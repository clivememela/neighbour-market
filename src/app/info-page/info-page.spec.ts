import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';
import { UserService } from '../services/user.service';
import { SellerService } from '../services/seller.service';
import { ProductService } from '../services/product.service';
import { InfoPageComponent } from './info-page';

describe('InfoPageComponent', () => {
  let lastDialogMessage: string | undefined;

  async function createHarness(accepted = false): Promise<RouterTestingHarness> {
    lastDialogMessage = undefined;
    localStorage.removeItem('user');
    localStorage.removeItem('seller');
    const dialogStub = {
      open: (_component: unknown, config: { data: { message: string } }) => {
        lastDialogMessage = config.data.message;
        return { afterClosed: () => of(accepted) };
      },
    };

    TestBed.configureTestingModule({
      imports: [InfoPageComponent],
      providers: [
        provideRouter([
          { path: 'pages/:slug', component: InfoPageComponent },
          { path: 'auth', component: InfoPageComponent },
          { path: 'cart-page', component: InfoPageComponent },
          { path: 'my-orders', component: InfoPageComponent },
          { path: 'seller-home', component: InfoPageComponent },
          { path: 'seller-add-product', component: InfoPageComponent },
        ]),
      ],
    });
    TestBed.overrideComponent(InfoPageComponent, {
      add: { providers: [{ provide: MatDialog, useValue: dialogStub }] },
    });
    await TestBed.compileComponents();

    return RouterTestingHarness.create();
  }

  afterEach(() => localStorage.clear());

  it('renders the in-app policy placeholder content', async () => {
    const harness = await createHarness();
    await harness.navigateByUrl('/pages/policies', InfoPageComponent);

    expect(harness.routeNativeElement?.textContent).toContain('Policies');
    expect(harness.routeNativeElement?.textContent).toContain('Lorem ipsum');
  });

  it('updates page content when navigation reuses the information page component', async () => {
    const harness = await createHarness();
    const sitemap = await harness.navigateByUrl('/pages/sitemap', InfoPageComponent);

    expect(harness.routeNativeElement?.textContent).toContain('Sitemap');
    expect(harness.routeNativeElement?.textContent).toContain('seller account');
    expect(harness.routeNativeElement?.querySelector('a[routerLink="/pages/faq"]')).not.toBeNull();
    expect(
      harness.routeNativeElement?.querySelector('a[routerLink="/pages/terms-and-conditions"]'),
    ).not.toBeNull();

    const faq = await harness.navigateByUrl('/pages/faq', InfoPageComponent);
    expect(faq).toBe(sitemap);
    expect(harness.routeNativeElement?.textContent).toContain('Frequently Asked Questions');
    expect(harness.routeNativeElement?.textContent).toContain('How do I place an order?');
  });

  it('asks before leaving a signed-in session from Login / Sign-up', async () => {
    const harness = await createHarness(false);
    await harness.navigateByUrl('/pages/sitemap', InfoPageComponent);
    localStorage.setItem('user', JSON.stringify({ id: 1, name: 'Taylor' }));

    harness.routeNativeElement?.querySelector<HTMLAnchorElement>('a[href="/auth"]')?.click();
    expect(lastDialogMessage).toBe(
      'You are currently logged in as Taylor, who is a user. Continuing will log you out. Do you want to proceed?',
    );

    expect(localStorage.getItem('user')).not.toBeNull();
    expect(TestBed.inject(Router).url).toBe('/pages/sitemap');
  });

  it('identifies the signed-in seller in the Login / Sign-up confirmation', async () => {
    const harness = await createHarness(false);
    await harness.navigateByUrl('/pages/sitemap', InfoPageComponent);
    localStorage.setItem('seller', JSON.stringify({ id: 1, name: 'Morgan' }));

    harness.routeNativeElement?.querySelector<HTMLAnchorElement>('a[href="/auth"]')?.click();

    expect(lastDialogMessage).toBe(
      'You are currently logged in as Morgan, who is a seller. Continuing will log you out. Do you want to proceed?',
    );
    expect(localStorage.getItem('seller')).not.toBeNull();
  });

  it('confirms and switches a signed-in user to seller authentication', async () => {
    const harness = await createHarness(true);
    await harness.navigateByUrl('/pages/sitemap', InfoPageComponent);
    localStorage.setItem('user', JSON.stringify({ id: 1, name: 'Taylor' }));

    harness.routeNativeElement
      ?.querySelector<HTMLAnchorElement>('a[href="/seller-home"]')
      ?.click();
    await harness.fixture.whenStable();

    expect(lastDialogMessage).toBe(
      'You are currently logged in as Taylor, who is a user. You will be logged out and you will need to sign up/login as a seller.',
    );
    expect(localStorage.getItem('user')).toBeNull();
    expect(TestBed.inject(UserService).isLoggedIn$.value).toBe(false);
    expect(TestBed.inject(SellerService).isSellerLoggedIn.value).toBe(false);
    expect(TestBed.inject(Router).url).toContain('/auth?');
    expect(TestBed.inject(Router).url).toContain('role=seller');
    expect(TestBed.inject(Router).url).toContain('mode=login');
    expect(TestBed.inject(ProductService).cartData.value).toEqual([]);
  });

  it('keeps the signed-in user in place when seller switching is declined', async () => {
    const harness = await createHarness(false);
    await harness.navigateByUrl('/pages/sitemap', InfoPageComponent);
    localStorage.setItem('user', JSON.stringify({ id: 1, name: 'Taylor' }));

    harness.routeNativeElement
      ?.querySelector<HTMLAnchorElement>('a[href="/seller-add-product"]')
      ?.click();
    expect(lastDialogMessage).toBe(
      'You are currently logged in as Taylor, who is a user. You will be logged out and you will need to sign up/login as a seller.',
    );

    expect(localStorage.getItem('user')).not.toBeNull();
    expect(TestBed.inject(Router).url).toBe('/pages/sitemap');
  });

  it('routes guests from Cart and My Orders to user login/signup', async () => {
    const harness = await createHarness();
    await harness.navigateByUrl('/pages/sitemap', InfoPageComponent);

    const cartLink = harness.routeNativeElement?.querySelector<HTMLAnchorElement>(
      'a[href="/auth?role=user&mode=login"]',
    );
    cartLink?.click();
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toContain('/auth?role=user&mode=login');

    await harness.navigateByUrl('/pages/sitemap', InfoPageComponent);
    const ordersLink = Array.from(
      harness.routeNativeElement?.querySelectorAll<HTMLAnchorElement>(
        'a[href="/auth?role=user&mode=login"]',
      ) ?? [],
    ).find((link) => link.textContent?.includes('My Orders'));
    ordersLink?.click();
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toContain('/auth?role=user&mode=login');
  });

  it('takes signed-in users to Cart and My Orders without asking them to switch accounts', async () => {
    const harness = await createHarness();
    await harness.navigateByUrl('/pages/sitemap', InfoPageComponent);
    localStorage.setItem('user', JSON.stringify({ id: 1 }));

    harness.routeNativeElement
      ?.querySelector<HTMLAnchorElement>('a[href="/auth?role=user&mode=login"]')
      ?.click();
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/cart-page');

    await harness.navigateByUrl('/pages/sitemap', InfoPageComponent);
    const ordersLink = Array.from(
      harness.routeNativeElement?.querySelectorAll<HTMLAnchorElement>(
        'a[href="/auth?role=user&mode=login"]',
      ) ?? [],
    ).find((link) => link.textContent?.includes('My Orders'));
    ordersLink?.click();
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/my-orders');
  });

  it('confirms before switching a signed-in seller to a user account', async () => {
    const harness = await createHarness(true);
    await harness.navigateByUrl('/pages/sitemap', InfoPageComponent);
    localStorage.setItem('seller', JSON.stringify({ id: 1, name: 'Morgan' }));

    harness.routeNativeElement
      ?.querySelector<HTMLAnchorElement>('a[href="/auth?role=user&mode=login"]')
      ?.click();
    await harness.fixture.whenStable();

    expect(lastDialogMessage).toBe(
      'You are currently logged in as Morgan, who is a seller. You will be logged out and you will need to sign up/login as a user.',
    );
    expect(localStorage.getItem('seller')).toBeNull();
    expect(TestBed.inject(Router).url).toContain('/auth?role=user&mode=login');
  });
});
