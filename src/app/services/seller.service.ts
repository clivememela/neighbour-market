import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { login, signUp } from '../data-types';
import { BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class SellerService {
  isSellerLoggedIn = new BehaviorSubject<boolean>(false);
  isLoginError = new BehaviorSubject<boolean>(false);

  constructor(
    private http: HttpClient,
    private router: Router,
  ) {}

  userSignUp(data: signUp) {
    console.warn('Service: userSignUp called ...');
    return this.http
      .post<signUp>('http://localhost:3000/sellers', data, {
        observe: 'response',
      })
      .subscribe((result) => {
        console.warn(result);
        if (result) {
          console.warn('User signed up successfully');
          this.isSellerLoggedIn.next(true);
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem('seller', JSON.stringify(result.body));
            this.router.navigate(['seller-home']);
          }
        }
      });
  }

  reloadSeller() {
    if (typeof localStorage !== 'undefined' && localStorage.getItem('seller')) {
      this.isSellerLoggedIn.next(true);
      this.router.navigate(['seller-home']);
    }
  }

  userLogin(data: login) {
    return this.http
      .get<signUp[]>(`http://localhost:3000/sellers?email=${data.email}&password=${data.password}`, {
        observe: 'response',
      });
  }
}
