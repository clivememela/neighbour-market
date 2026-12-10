import { Component, Inject, Signal, computed } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { map } from 'rxjs';
import { UserService } from '../services/user.service';
import { SellerService } from '../services/seller.service';
import { ProductService } from '../services/product.service';

interface AccountConfirmationData {
  title: string;
  message: string;
}

@Component({
  standalone: true,
  imports: [MatButtonModule, MatDialogModule],
  template: `
    <h2 mat-dialog-title>{{ data.title }}</h2>
    <mat-dialog-content>{{ data.message }}</mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button [mat-dialog-close]="false">Decline</button>
      <button mat-flat-button [mat-dialog-close]="true">Accept</button>
    </mat-dialog-actions>
  `,
})
class AccountConfirmationDialogComponent {
  constructor(@Inject(MAT_DIALOG_DATA) readonly data: AccountConfirmationData) {}
}

interface PageSection {
  heading: string;
  paragraphs: string[];
}

interface PageContent {
  title: string;
  introduction: string;
  sections: PageSection[];
}

const PAGE_CONTENT: Record<string, PageContent> = {
  policies: {
    title: 'Policies',
    introduction: 'Sample store policies for demonstration purposes.',
    sections: [
      {
        heading: 'Privacy',
        paragraphs: [
          'Lorem ipsum dolor sit amet, consectetur adipiscing elit. We use account and order details to provide and improve the shopping experience.',
          'Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. This sample page does not describe a finalized privacy policy.',
        ],
      },
      {
        heading: 'Returns and refunds',
        paragraphs: [
          'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris. Contact the store before returning an item and include your order details.',
        ],
      },
    ],
  },
  'terms-and-conditions': {
    title: 'Terms and Conditions',
    introduction: 'Sample terms for using this demonstration store.',
    sections: [
      {
        heading: 'Using the store',
        paragraphs: [
          'Lorem ipsum dolor sit amet, consectetur adipiscing elit. By using this sample application, you agree to provide accurate account and checkout information.',
        ],
      },
      {
        heading: 'Orders and availability',
        paragraphs: [
          'Nunc non blandit massa enim nec dui nunc mattis enim. Product information and availability in this demonstration application may change.',
        ],
      },
    ],
  },
  'help-center': {
    title: 'Help Center',
    introduction: 'Find help with shopping, orders, and your account.',
    sections: [
      {
        heading: 'Orders and delivery',
        paragraphs: [
          'Open My Orders while signed in to review or cancel an order. Delivery details are shown during checkout.',
        ],
      },
      {
        heading: 'Shopping and your account',
        paragraphs: [
          'Use product search to find items, add them to your cart, and update quantities before checkout. Sign in to keep your cart associated with your account.',
        ],
      },
    ],
  },
  faq: {
    title: 'Frequently Asked Questions',
    introduction: 'Answers to common questions about this store.',
    sections: [
      {
        heading: 'How do I place an order?',
        paragraphs: ['Add products to your cart, select Checkout, and enter your shipping details.'],
      },
      {
        heading: 'Where can I see my orders?',
        paragraphs: ['Sign in as a user and open My Orders from the header.'],
      },
      {
        heading: 'Can I change an item quantity?',
        paragraphs: ['Update the quantity in your cart or on the product details page before placing your order.'],
      },
      {
        heading: 'How do I sell products?',
        paragraphs: ['Choose Become a Seller in the footer to open seller sign-up.'],
      },
    ],
  },
  sitemap: {
    title: 'Sitemap',
    introduction: 'Browse the main pages and features of the application.',
    sections: [],
  },
};

@Component({
  imports: [RouterLink, MatButtonModule, MatCardModule, MatDialogModule, MatIconModule],
  selector: 'app-info-page',
  styleUrl: './info-page.css',
  templateUrl: './info-page.html',
})
export class InfoPageComponent {
  readonly slug: Signal<string>;
  readonly page: Signal<PageContent | undefined>;

  constructor(
    route: ActivatedRoute,
    private router: Router,
    private dialog: MatDialog,
    private user: UserService,
    private seller: SellerService,
    private product: ProductService,
  ) {
    this.slug = toSignal(route.paramMap.pipe(map((params) => params.get('slug') ?? '')), {
      initialValue: route.snapshot.paramMap.get('slug') ?? '',
    });
    this.page = computed(() => PAGE_CONTENT[this.slug()]);
  }

  loginSignUpClick(event: MouseEvent): void {
    event.preventDefault();
    const destination = (event.currentTarget as HTMLAnchorElement).dataset['userDestination'];
    if (destination === 'cart-page' || destination === 'my-orders') {
      this.handleUserDestination(destination);
      return;
    }

    if (!this.isSignedIn()) {
      void this.router.navigate(['/auth']);
      return;
    }

    this.confirmAccountChange(
      `${this.getSignedInAccountDescription()} Continuing will log you out. Do you want to proceed?`,
      () => {
        this.logOut();
        void this.router.navigate(['/auth']);
      },
    );
  }

  sellerActionClick(
    event: MouseEvent,
    destination: 'become-seller' | 'seller-home' | 'seller-add-product',
  ): void {
    event.preventDefault();

    if (this.isUserSignedIn() && !this.isSellerSignedIn()) {
      this.confirmAccountChange(
        `${this.getSignedInAccountDescription()} You will be logged out and you will need to sign up/login as a seller.`,
        () => {
          this.logOut();
          this.navigateToSellerAuth();
        },
      );
      return;
    }

    if (this.isSellerSignedIn()) {
      void this.router.navigate([
        destination === 'become-seller' ? '/seller-home' : `/${destination}`,
      ]);
      return;
    }

    this.navigateToSellerAuth(destination === 'become-seller' ? 'signup' : 'login');
  }

  private handleUserDestination(destination: 'cart-page' | 'my-orders'): void {
    if (this.isUserSignedIn() && !this.isSellerSignedIn()) {
      void this.router.navigate([`/${destination}`]);
      return;
    }

    if (this.isSellerSignedIn()) {
      this.confirmAccountChange(
        `${this.getSignedInAccountDescription()} You will be logged out and you will need to sign up/login as a user.`,
        () => {
          this.logOut();
          this.navigateToUserAuth();
        },
      );
      return;
    }

    this.navigateToUserAuth();
  }

  private isSignedIn(): boolean {
    return this.isUserSignedIn() || this.isSellerSignedIn();
  }

  private isUserSignedIn(): boolean {
    return typeof localStorage !== 'undefined' && !!localStorage.getItem('user');
  }

  private isSellerSignedIn(): boolean {
    return typeof localStorage !== 'undefined' && !!localStorage.getItem('seller');
  }

  private getSignedInAccountDescription(): string {
    const account = this.getSignedInAccount();
    return `You are currently logged in as ${account.name}, who is a ${account.role}.`;
  }

  private getSignedInAccount(): { name: string; role: 'user' | 'seller' } {
    const role = this.isSellerSignedIn() ? 'seller' : 'user';
    const storedAccount = localStorage.getItem(role);
    const account: unknown = storedAccount ? JSON.parse(storedAccount) : null;
    const name =
      account &&
      typeof account === 'object' &&
      'name' in account &&
      typeof account.name === 'string' &&
      account.name.trim()
        ? account.name.trim()
        : 'Unknown account';

    return { name, role };
  }

  private confirmAccountChange(message: string, onAccept: () => void): void {
    this.dialog
      .open(AccountConfirmationDialogComponent, {
        data: { title: 'Confirm account change', message },
        maxWidth: '90vw',
      })
      .afterClosed()
      .subscribe((accepted) => {
        if (accepted) onAccept();
      });
  }

  private logOut(): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('user');
      localStorage.removeItem('seller');
    }
    this.user.isLoggedIn$.next(false);
    this.seller.isSellerLoggedIn.next(false);
    this.product.cartData.next([]);
  }

  private navigateToSellerAuth(mode: 'login' | 'signup' = 'login'): void {
    void this.router.navigate(['/auth'], {
      queryParams: { role: 'seller', mode },
    });
  }

  private navigateToUserAuth(): void {
    void this.router.navigate(['/auth'], {
      queryParams: { role: 'user', mode: 'login' },
    });
  }
}
