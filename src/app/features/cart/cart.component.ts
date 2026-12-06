import { Component } from '@angular/core';
import { MessageService } from 'primeng/api';
import { Observable } from 'rxjs';
import { CartItem, CartSummary } from '../../core/models/cart.model';
import { FulfillmentType } from '../../core/models/order.model';
import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.scss']
})
export class CartComponent {
  readonly items$: Observable<CartItem[]> = this.cartService.items$;
  readonly summary$: Observable<CartSummary> = this.cartService.summary$;
  readonly fulfillmentType$: Observable<FulfillmentType> = this.cartService.fulfillmentType$;

  readonly fulfillmentOptions = [
    { label: 'Delivery', value: 'delivery' as FulfillmentType, icon: 'pi pi-truck' },
    { label: 'Pickup', value: 'pickup' as FulfillmentType, icon: 'pi pi-shopping-bag' }
  ];

  promoInput = '';
  readonly freeDeliveryThreshold = 35;

  constructor(
    private readonly cartService: CartService,
    private readonly messageService: MessageService
  ) {}

  updateQty(cartItemId: string, delta: number): void {
    this.cartService.updateQuantity(cartItemId, delta);
  }

  removeItem(cartItemId: string): void {
    this.cartService.removeItem(cartItemId);
    this.messageService.add({
      severity: 'info',
      summary: 'Removed',
      detail: 'Item removed from cart',
      life: 1500
    });
  }

  clearCart(): void {
    this.cartService.clearCart();
  }

  onFulfillmentChange(type: FulfillmentType): void {
    this.cartService.setFulfillmentType(type);
  }

  applyPromo(): void {
    const result = this.cartService.applyPromoCode(this.promoInput);
    this.messageService.add({
      severity: result.valid ? 'success' : 'warn',
      summary: result.valid ? 'Promo Applied' : 'Invalid Code',
      detail: result.message,
      life: 2400
    });
    if (result.valid) {
      this.promoInput = '';
    }
  }

  removePromo(): void {
    this.cartService.removePromoCode();
  }

  getFreeDeliveryProgress(subtotal: number): number {
    return Math.min(100, Math.round((subtotal / this.freeDeliveryThreshold) * 100));
  }

  getRemainingForFreeDelivery(subtotal: number): number {
    return Math.max(0, this.freeDeliveryThreshold - subtotal);
  }
}
