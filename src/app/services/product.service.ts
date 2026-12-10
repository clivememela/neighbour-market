import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, of, tap } from 'rxjs';
import { cart, order, product } from '../data-types';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  cartData = new BehaviorSubject<(product | cart)[]>([]);
  ordersData = new BehaviorSubject<order[]>([]);
  constructor(private http: HttpClient) {}

  addProduct(data: product) {
    console.warn('addProduct service called');
    return this.http.post('http://localhost:3000/products', data);
  }
  productList() {
    console.warn('product list service called');
    return this.http.get<product[]>('http://localhost:3000/products', {
      headers: { 'Cache-Control': 'no-cache' },
    });
  }

  deleteProduct(id: number) {
    console.warn('delete product service called', id);
    return this.http.delete(`http://localhost:3000/products/${id}`);
  }

  getProduct(id: string) {
    console.warn('get product service called for product with ID:', id);
    return this.http.get<product>(`http://localhost:3000/products/${id}`);
  }

  updateProduct(product: product) {
    console.warn('update product service called', product);
    return this.http.put<product>(`http://localhost:3000/products/${product.id}`, product);
  }

  popularProducts() {
    console.warn('popular products service called');
    return this.http.get<product[]>('http://localhost:3000/products?_limit=5');
  }

  trendingProducts() {
    console.warn('trending products service called');
    return this.http.get<product[]>('http://localhost:3000/products?_limit=8');
  }

  searchProduct(query: string) {
    console.warn('search product service called with query ', query);
    return this.http.get<product[]>('http://localhost:3000/products', {
      params: { q: query.trim() },
    });
  }

  localAddToCart(data: product) {
    let cartData = [];
    let localCart = localStorage.getItem('localCart');
    if (!localCart) {
      localStorage.setItem('localCart', JSON.stringify([data]));
      this.cartData.next([data]);
    } else {
      cartData = JSON.parse(localCart);
      cartData.push(data);
      localStorage.setItem('localCart', JSON.stringify(cartData));
      this.cartData.next(cartData);
    }
  }

  removeItemFromCart(productId: number) {
    console.warn('remove item from cart service called for ID ', productId);
    let cartData = localStorage.getItem('localCart');
    if (cartData) {
      let items: product[] = JSON.parse(cartData);
      items = items.filter((item: product) => productId !== item.id);
      localStorage.setItem('localCart', JSON.stringify(items));
      this.cartData.next(items);
    }
  }

  updateLocalCartQuantity(productId: number, quantity: number): boolean {
    const storedCart = localStorage.getItem('localCart');
    if (!storedCart) return false;

    const storedItems: product[] = JSON.parse(storedCart);
    let updated = false;
    const items = storedItems.map((item) => {
      if (item.id !== productId) return item;
      updated = true;
      return { ...item, quantity };
    });
    if (!updated) return false;

    localStorage.setItem('localCart', JSON.stringify(items));
    this.cartData.next(items);
    return true;
  }

  addToCart(cartData: cart) {
    console.warn('add to cart service called for data : ', cartData);
    return this.http.post<cart>('http://localhost:3000/cart', cartData);
  }

  updateCartQuantity(cartId: number, quantity: number) {
    return this.http.patch<cart>(`http://localhost:3000/cart/${cartId}`, { quantity });
  }

  getCartList(userId: number) {
    return this.http
      .get<cart[]>('http://localhost:3000/cart?userId=' + userId, {
        observe: 'response',
      })
      .subscribe((result) => {
        if (result && result.body) {
          this.cartData.next(result.body);
        }
      });
  }

  removeToCart(cartId: number) {
    return this.http.delete('http://localhost:3000/cart/' + cartId);
  }

  currentCart() {
    let userStore = localStorage.getItem('user');
    if (!userStore) return null;
    let userData = JSON.parse(userStore);
    return this.http.get<cart[]>('http://localhost:3000/cart?userId=' + userData.id);
  }

  orderNow(data: order) {
    return this.http.post<order>('http://localhost:3000/orders', data).pipe(
      tap((createdOrder) => {
        this.ordersData.next([
          ...this.ordersData.value.filter((order) => order.id !== createdOrder.id),
          createdOrder,
        ]);
      }),
    );
  }

  orderList() {
    const userStore = localStorage.getItem('user');
    if (!userStore) {
      this.ordersData.next([]);
      return of([] as order[]);
    }
    const userData = JSON.parse(userStore);
    return this.http
      .get<order[]>('http://localhost:3000/orders?userId=' + userData.id)
      .pipe(tap((orders) => this.ordersData.next(orders)));
  }

  deleteCartItems(cartId: number) {
    return this.http.delete('http://localhost:3000/cart/' + cartId).subscribe((result) => {
      this.cartData.next([]);
    });
  }

  cancelOrder(orderId: number|undefined) {
    return this.http.delete('http://localhost:3000/orders/' + orderId).pipe(
      tap(() => {
        this.ordersData.next(this.ordersData.value.filter((order) => order.id !== orderId));
      }),
    );
  }
}
