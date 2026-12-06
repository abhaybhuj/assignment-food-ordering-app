import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map, shareReplay } from 'rxjs';
import { MenuCategory, MenuItem, RestaurantData } from '../models/menu-item.model';

@Injectable({
  providedIn: 'root'
})
export class MenuService {
  private readonly data$: Observable<RestaurantData>;

  constructor(private readonly http: HttpClient) {
    this.data$ = this.http
      .get<RestaurantData>('assets/data/menu.json')
      .pipe(shareReplay(1));
  }

  getRestaurantInfo(): Observable<RestaurantData['restaurant']> {
    return this.data$.pipe(map((data) => data.restaurant));
  }

  getCategories(): Observable<MenuCategory[]> {
    return this.data$.pipe(map((data) => data.categories));
  }

  getItems(): Observable<MenuItem[]> {
    return this.data$.pipe(map((data) => data.items));
  }

  getFeaturedItems(): Observable<MenuItem[]> {
    return this.data$.pipe(
      map((data) => data.items.filter((item) => item.featured))
    );
  }

  getPopularItems(): Observable<MenuItem[]> {
    return this.data$.pipe(
      map((data) => data.items.filter((item) => item.popular))
    );
  }

  getItemById(id: string): Observable<MenuItem | undefined> {
    return this.data$.pipe(
      map((data) => data.items.find((item) => item.id === id))
    );
  }
}
