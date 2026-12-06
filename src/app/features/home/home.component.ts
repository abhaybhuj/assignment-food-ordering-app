import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { MenuCategory, MenuItem, RestaurantData } from '../../core/models/menu-item.model';
import { MenuService } from '../../core/services/menu.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent {
  readonly restaurant$: Observable<RestaurantData['restaurant']> =
    this.menuService.getRestaurantInfo();
  readonly categories$: Observable<MenuCategory[]> = this.menuService.getCategories();
  readonly featuredItems$: Observable<MenuItem[]> = this.menuService.getFeaturedItems();
  readonly popularItems$: Observable<MenuItem[]> = this.menuService.getPopularItems();

  constructor(
    private readonly menuService: MenuService,
    private readonly router: Router
  ) {}

  goToCategory(categoryId: string): void {
    this.router.navigate(['/menu'], { queryParams: { category: categoryId } });
  }
}
