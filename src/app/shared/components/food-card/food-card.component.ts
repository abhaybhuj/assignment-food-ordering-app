import { Component, Input, OnInit } from '@angular/core';
import { MessageService } from 'primeng/api';
import { Observable, of } from 'rxjs';
import { DietaryTag, MenuItem } from '../../../core/models/menu-item.model';
import { CartService } from '../../../core/services/cart.service';
import { ItemDetailService } from '../../../core/services/item-detail.service';

@Component({
  selector: 'app-food-card',
  templateUrl: './food-card.component.html',
  styleUrls: ['./food-card.component.scss']
})
export class FoodCardComponent implements OnInit {
  @Input() item!: MenuItem;
  quantity$: Observable<number> = of(0);

  constructor(
    private readonly cartService: CartService,
    private readonly itemDetailService: ItemDetailService,
    private readonly messageService: MessageService
  ) {}

  ngOnInit(): void {
    if (this.item) {
      this.quantity$ = this.cartService.getItemQuantity(this.item.id);
    }
  }

  openDetails(): void {
    this.itemDetailService.open(this.item);
  }

  quickAdd(event: Event): void {
    event.stopPropagation();
    const defaultSpice = this.item.spiceLevels?.[0];
    this.cartService.addToCart(this.item, 1, defaultSpice, []);
    this.messageService.add({
      severity: 'success',
      summary: 'Added to Cart',
      detail: `${this.item.name} added`,
      life: 1800
    });
  }

  decrement(event: Event): void {
    event.stopPropagation();
    this.cartService.updateQuickQuantityByMenuId(this.item.id, -1);
  }

  increment(event: Event): void {
    event.stopPropagation();
    this.cartService.updateQuickQuantityByMenuId(this.item.id, 1);
  }

  getDietaryLabel(tag: DietaryTag): string {
    const labels: Record<DietaryTag, string> = {
      veg: 'Veg',
      vegan: 'Vegan',
      'gluten-free': 'GF',
      spicy: 'Spicy',
      'chef-special': 'Chef Pick'
    };
    return labels[tag];
  }
}
