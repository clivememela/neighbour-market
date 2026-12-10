import { Component, OnInit, signal } from '@angular/core';
import { product } from '../data-types';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductService } from '../services/product.service';
import { catchError, distinctUntilChanged, map, of, switchMap } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  imports: [RouterLink, MatCardModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  selector: 'app-search',
  styleUrl: './search.css',
  templateUrl: './search.html',
})
export class SearchComponent implements OnInit {
  searchResult = signal<product[]>([]);
  searchError = signal(false);
  isLoading = signal(false);

  constructor(
    private activatedRoute: ActivatedRoute,
    private product: ProductService,
  ) {}

  ngOnInit(): void {
    this.activatedRoute.paramMap
      .pipe(
        map((params) => params.get('query')?.trim() ?? ''),
        distinctUntilChanged(),
        switchMap((query) => {
          this.searchError.set(false);
          this.isLoading.set(!!query);
          if (!query) return of([]);

          console.warn('Performing search for:', query)

          return this.product.searchProduct(query).pipe(
            catchError((error: unknown) => {
              console.error('Product search failed', error);
              this.searchError.set(true);
              this.isLoading.set(false);
              return of([]);
            }),
          );
        }),
      )
      .subscribe((result) => {
        this.searchResult.set(result);
        this.isLoading.set(false);
      });
  }
}
