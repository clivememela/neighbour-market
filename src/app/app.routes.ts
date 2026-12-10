import { Routes } from '@angular/router';
import { HomeComponent } from './home/home';
import { SellerHomeComponent } from './seller-home/seller-home';
import { SellerAddProductComponent } from './seller-add-product/seller-add-product';
import { SellerUpdateProductComponent } from './seller-update-product/seller-update-product';
import { authGuard } from './auth-guard';
import { SearchComponent } from './search/search';
import { ProductDetailsComponent } from './product-details/product-details';
import { UserAuthComponent } from './user-auth/user-auth';
import { CartPageComponent } from './cart-page/cart-page';
import { CheckoutComponent } from './checkout/checkout';
import { MyOrdersComponent } from './my-orders/my-orders';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'auth', component: UserAuthComponent },
  { path: 'seller-auth', redirectTo: 'auth?role=seller&mode=signup' },
  { path: 'seller-home', component: SellerHomeComponent, canActivate: [authGuard] },
  { path: 'seller-add-product', component: SellerAddProductComponent, canActivate: [authGuard] },
  {
    path: 'seller-update-product/:id',
    component: SellerUpdateProductComponent,
    canActivate: [authGuard],
  },
  { path: 'search/:query', component: SearchComponent },
  { path: 'details/:productId', component: ProductDetailsComponent },
  { path: 'user-auth', redirectTo: 'auth' },
  { path: 'cart-page', component: CartPageComponent },
  { path: 'checkout', component: CheckoutComponent },
  { path: 'my-orders', component: MyOrdersComponent },
  {
    path: 'pages/:slug',
    loadComponent: () => import('./info-page/info-page').then((module) => module.InfoPageComponent),
  },
];
