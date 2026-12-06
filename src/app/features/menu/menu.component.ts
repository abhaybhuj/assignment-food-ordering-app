import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  BehaviorSubject,
  Observable,
  combineLatest,
  debounceTime,
  distinctUntilChanged,
  map,
  startWith
} from 'rxjs';
import { DietaryTag, MenuCategory, MenuItem } from '../../core/models/menu-item.model';
import { MenuService } from '../../core/services/menu.service';

@Component({
  selector: 'app-menu',
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.scss']
})
export class MenuComponent implements OnInit {
  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly selectedCategory$ = new BehaviorSubject<string>('all');
  readonly selectedDietary$ = new BehaviorSubject<DietaryTag | null>(null);

  readonly categories$: Observable<MenuCategory[]> = this.menuService.getCategories();

  readonly dietaryOptions: { tag: DietaryTag; label: string }[] = [
    { tag: 'veg', label: 'Vegetarian' },
    { tag: 'vegan', label: 'Vegan' },
    { tag: 'gluten-free', label: 'Gluten-Free' },
    { tag: 'spicy', label: 'Spicy' },
    { tag: 'chef-special', label: 'Chef Pick' }
  ];

  readonly filteredItems$: Observable<MenuItem[]> = combineLatest([
    this.menuService.getItems(),
    this.searchControl.valueChanges.pipe(
      startWith(''),
      debounceTime(150),
      distinctUntilChanged()
    ),
    this.selectedCategory$,
    this.selectedDietary$
  ]).pipe(
    map(([items, query, categoryId, dietary]) => {
      const normalizedQuery = query.trim().toLowerCase();
      return items.filter((item) => {
        const matchesCategory = categoryId === 'all' || item.categoryId === categoryId;
        const matchesDietary = !dietary || item.dietary.includes(dietary);
        const matchesSearch =
          !normalizedQuery ||
          item.name.toLowerCase().includes(normalizedQuery) ||
          item.description.toLowerCase().includes(normalizedQuery);
        return matchesCategory && matchesDietary && matchesSearch;
      });
    })
  );

  constructor(
    private readonly menuService: MenuService,
    private readonly route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const category = params.get('category');
      if (category) {
        this.selectedCategory$.next(category);
      }
    });
  }

  selectCategory(categoryId: string): void {
    this.selectedCategory$.next(categoryId);
  }

  toggleDietary(tag: DietaryTag): void {
    const current = this.selectedDietary$.value;
    this.selectedDietary$.next(current === tag ? null : tag);
  }

  resetFilters(): void {
    this.searchControl.setValue('');
    this.selectedCategory$.next('all');
    this.selectedDietary$.next(null);
  }
}
