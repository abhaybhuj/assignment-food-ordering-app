import { Component } from '@angular/core';
import { Observable } from 'rxjs';
import { CartService } from '../../../core/services/cart.service';
import { FulfillmentType } from '../../../core/models/order.model';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent {
  readonly itemCount$: Observable<number> = this.cartService.itemCount$;
  readonly fulfillmentType$: Observable<FulfillmentType> = this.cartService.fulfillmentType$;

  constructor(private readonly cartService: CartService) {}

  toggleFulfillment(current: FulfillmentType | null): void {
    const next: FulfillmentType = current === 'pickup' ? 'delivery' : 'pickup';
    this.cartService.setFulfillmentType(next);
  }
}
