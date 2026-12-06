import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, delay, of, tap } from 'rxjs';
import { CartItem, CartSummary } from '../models/cart.model';
import { CustomerInfo, FulfillmentType, Order } from '../models/order.model';

const ORDERS_STORAGE_KEY = 'saffron_ember_orders_v1';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private readonly ordersSubject = new BehaviorSubject<Order[]>(this.loadOrders());
  private readonly latestOrderSubject = new BehaviorSubject<Order | null>(
    this.ordersSubject.value[0] ?? null
  );

  readonly orders$: Observable<Order[]> = this.ordersSubject.asObservable();
  readonly latestOrder$: Observable<Order | null> = this.latestOrderSubject.asObservable();

  placeOrder(
    fulfillmentType: FulfillmentType,
    customer: CustomerInfo,
    items: CartItem[],
    summary: CartSummary
  ): Observable<Order> {
    const orderNumber = Math.floor(1000 + Math.random() * 9000);
    const order: Order = {
      orderId: `ORD-${orderNumber}`,
      createdAt: new Date().toISOString(),
      fulfillmentType,
      customer,
      items: items.map((item) => ({ ...item })),
      summary: { ...summary },
      estimatedMinutes: fulfillmentType === 'delivery' ? 30 : 18,
      status: 'confirmed'
    };

    return of(order).pipe(
      delay(450),
      tap((created) => {
        const updated = [created, ...this.ordersSubject.value];
        this.ordersSubject.next(updated);
        this.latestOrderSubject.next(created);
        this.saveOrders(updated);
      })
    );
  }

  getOrderById(orderId: string): Order | undefined {
    return this.ordersSubject.value.find((order) => order.orderId === orderId);
  }

  private loadOrders(): Order[] {
    try {
      const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Order[]) : [];
    } catch {
      return [];
    }
  }

  private saveOrders(orders: Order[]): void {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders.slice(0, 20)));
    } catch {
      // Ignore storage errors
    }
  }
}
