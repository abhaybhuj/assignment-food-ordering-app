import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Observable } from 'rxjs';
import { Order } from '../../core/models/order.model';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';

@Component({
  selector: 'app-orders',
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.scss']
})
export class OrdersComponent {
  readonly orders$: Observable<Order[]> = this.orderService.orders$;

  constructor(
    private readonly orderService: OrderService,
    private readonly cartService: CartService,
    private readonly messageService: MessageService,
    private readonly router: Router
  ) {}

  reorder(order: Order): void {
    for (const item of order.items) {
      this.cartService.addToCart(
        item.menuItem,
        item.quantity,
        item.selectedSpiceLevel,
        item.selectedAddOns,
        item.specialInstructions
      );
    }
    this.messageService.add({
      severity: 'success',
      summary: 'Added to Cart',
      detail: `Items from #${order.orderId} added to your cart.`,
      life: 2200
    });
    this.router.navigate(['/cart']);
  }
}
