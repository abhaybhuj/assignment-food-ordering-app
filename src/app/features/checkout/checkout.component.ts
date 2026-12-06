import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { Observable, Subscription } from 'rxjs';
import { CartItem, CartSummary } from '../../core/models/cart.model';
import { RestaurantData } from '../../core/models/menu-item.model';
import { FulfillmentType, Order } from '../../core/models/order.model';
import { CartService } from '../../core/services/cart.service';
import { MenuService } from '../../core/services/menu.service';
import { OrderService } from '../../core/services/order.service';

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.scss']
})
export class CheckoutComponent implements OnInit, OnDestroy {
  readonly items$: Observable<CartItem[]> = this.cartService.items$;
  readonly summary$: Observable<CartSummary> = this.cartService.summary$;
  readonly restaurant$: Observable<RestaurantData['restaurant']> =
    this.menuService.getRestaurantInfo();

  readonly fulfillmentOptions = [
    { label: 'Delivery', value: 'delivery' as FulfillmentType },
    { label: 'Pickup', value: 'pickup' as FulfillmentType }
  ];

  fulfillmentType: FulfillmentType = 'delivery';
  checkoutForm!: FormGroup;
  isSubmitting = false;
  confirmedOrder: Order | null = null;

  private sub?: Subscription;

  constructor(
    private readonly fb: FormBuilder,
    private readonly cartService: CartService,
    private readonly menuService: MenuService,
    private readonly orderService: OrderService,
    private readonly messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.checkoutForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9+\-\s()]{7,18}$/)]],
      email: ['', [Validators.required, Validators.email]],
      streetAddress: ['', Validators.required],
      apartment: [''],
      city: ['', Validators.required],
      deliveryNotes: ['']
    });

    this.sub = this.cartService.fulfillmentType$.subscribe((type) => {
      this.fulfillmentType = type;
      this.updateAddressValidators(type);
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  onFulfillmentChange(type: FulfillmentType): void {
    this.cartService.setFulfillmentType(type);
  }

  hasError(controlName: string): boolean {
    const control = this.checkoutForm.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  placeOrder(): void {
    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      this.messageService.add({
        severity: 'warn',
        summary: 'Missing Details',
        detail: 'Please complete all required fields.',
        life: 2500
      });
      return;
    }

    const items = this.cartService.getSnapshotItems();
    if (items.length === 0) {
      return;
    }

    const summary = this.cartService.getSnapshotSummary();
    this.isSubmitting = true;

    this.orderService
      .placeOrder(this.fulfillmentType, this.checkoutForm.value, items, summary)
      .subscribe({
        next: (order) => {
          this.isSubmitting = false;
          this.confirmedOrder = order;
          this.cartService.clearCart();
          this.messageService.add({
            severity: 'success',
            summary: 'Order Confirmed!',
            detail: `Order ${order.orderId} has been received.`,
            life: 3500
          });
        },
        error: () => {
          this.isSubmitting = false;
        }
      });
  }

  private updateAddressValidators(type: FulfillmentType): void {
    const street = this.checkoutForm.get('streetAddress');
    const city = this.checkoutForm.get('city');
    if (!street || !city) {
      return;
    }

    if (type === 'delivery') {
      street.setValidators([Validators.required]);
      city.setValidators([Validators.required]);
    } else {
      street.clearValidators();
      city.clearValidators();
    }
    street.updateValueAndValidity();
    city.updateValueAndValidity();
  }
}
