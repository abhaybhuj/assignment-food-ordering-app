import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, combineLatest, map } from 'rxjs';
import { CartItem, CartSummary } from '../models/cart.model';
import { CustomizationOption, MenuItem } from '../models/menu-item.model';
import { FulfillmentType } from '../models/order.model';

const CART_STORAGE_KEY = 'saffron_ember_cart_v1';
const PROMO_STORAGE_KEY = 'saffron_ember_promo_v1';
const TAX_RATE = 0.08;
const BASE_DELIVERY_FEE = 3.99;
const FREE_DELIVERY_THRESHOLD = 35;

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private readonly itemsSubject = new BehaviorSubject<CartItem[]>(this.loadCart());
  private readonly fulfillmentSubject = new BehaviorSubject<FulfillmentType>('delivery');
  private readonly promoCodeSubject = new BehaviorSubject<string | undefined>(this.loadPromo());

  readonly items$: Observable<CartItem[]> = this.itemsSubject.asObservable();
  readonly fulfillmentType$: Observable<FulfillmentType> = this.fulfillmentSubject.asObservable();
  readonly promoCode$: Observable<string | undefined> = this.promoCodeSubject.asObservable();

  readonly itemCount$: Observable<number> = this.items$.pipe(
    map((items) => items.reduce((sum, item) => sum + item.quantity, 0))
  );

  readonly summary$: Observable<CartSummary> = combineLatest([
    this.items$,
    this.fulfillmentType$,
    this.promoCode$
  ]).pipe(
    map(([items, fulfillment, promoCode]) =>
      this.calculateSummary(items, fulfillment, promoCode)
    )
  );

  addToCart(
    menuItem: MenuItem,
    quantity = 1,
    selectedSpiceLevel?: string,
    selectedAddOns: CustomizationOption[] = [],
    specialInstructions?: string
  ): void {
    const sortedAddOns = [...selectedAddOns].sort((a, b) => a.id.localeCompare(b.id));
    const cartItemId = this.buildCartItemId(
      menuItem.id,
      selectedSpiceLevel,
      sortedAddOns,
      specialInstructions
    );

    const addOnTotal = sortedAddOns.reduce((sum, ao) => sum + ao.price, 0);
    const unitPrice = this.roundCurrency(menuItem.price + addOnTotal);
    const currentItems = [...this.itemsSubject.value];
    const existingIndex = currentItems.findIndex((ci) => ci.cartItemId === cartItemId);

    if (existingIndex > -1) {
      const existing = currentItems[existingIndex];
      const newQuantity = existing.quantity + quantity;
      currentItems[existingIndex] = {
        ...existing,
        quantity: newQuantity,
        totalPrice: this.roundCurrency(unitPrice * newQuantity)
      };
    } else {
      currentItems.push({
        cartItemId,
        menuItem,
        quantity,
        selectedSpiceLevel,
        selectedAddOns: sortedAddOns,
        specialInstructions: specialInstructions?.trim() || undefined,
        unitPrice,
        totalPrice: this.roundCurrency(unitPrice * quantity)
      });
    }

    this.commitCart(currentItems);
  }

  updateQuantity(cartItemId: string, delta: number): void {
    const currentItems = [...this.itemsSubject.value];
    const index = currentItems.findIndex((item) => item.cartItemId === cartItemId);
    if (index === -1) {
      return;
    }

    const updatedQty = currentItems[index].quantity + delta;
    if (updatedQty <= 0) {
      currentItems.splice(index, 1);
    } else {
      const item = currentItems[index];
      currentItems[index] = {
        ...item,
        quantity: updatedQty,
        totalPrice: this.roundCurrency(item.unitPrice * updatedQty)
      };
    }

    this.commitCart(currentItems);
  }

  updateQuickQuantityByMenuId(menuItemId: string, delta: number): void {
    const matching = this.itemsSubject.value.find((i) => i.menuItem.id === menuItemId);
    if (matching) {
      this.updateQuantity(matching.cartItemId, delta);
    }
  }

  getItemQuantity(menuItemId: string): Observable<number> {
    return this.items$.pipe(
      map((items) =>
        items
          .filter((item) => item.menuItem.id === menuItemId)
          .reduce((sum, item) => sum + item.quantity, 0)
      )
    );
  }

  removeItem(cartItemId: string): void {
    const filtered = this.itemsSubject.value.filter(
      (item) => item.cartItemId !== cartItemId
    );
    this.commitCart(filtered);
  }

  clearCart(): void {
    this.commitCart([]);
    this.removePromoCode();
  }

  setFulfillmentType(type: FulfillmentType): void {
    this.fulfillmentSubject.next(type);
  }

  applyPromoCode(code: string): { valid: boolean; message: string } {
    const normalized = code.trim().toUpperCase();
    if (!normalized) {
      return { valid: false, message: 'Please enter a promo code.' };
    }
    if (normalized === 'WELCOME10' || normalized === 'FREEDEL') {
      this.promoCodeSubject.next(normalized);
      localStorage.setItem(PROMO_STORAGE_KEY, normalized);
      return {
        valid: true,
        message:
          normalized === 'WELCOME10'
            ? '10% discount applied!'
            : 'Free delivery applied!'
      };
    }
    return {
      valid: false,
      message: 'Invalid code. Try WELCOME10 or FREEDEL.'
    };
  }

  removePromoCode(): void {
    this.promoCodeSubject.next(undefined);
    localStorage.removeItem(PROMO_STORAGE_KEY);
  }

  getSnapshotSummary(): CartSummary {
    return this.calculateSummary(
      this.itemsSubject.value,
      this.fulfillmentSubject.value,
      this.promoCodeSubject.value
    );
  }

  getSnapshotItems(): CartItem[] {
    return [...this.itemsSubject.value];
  }

  private calculateSummary(
    items: CartItem[],
    fulfillment: FulfillmentType,
    promoCode?: string
  ): CartSummary {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = this.roundCurrency(
      items.reduce((sum, item) => sum + item.totalPrice, 0)
    );

    if (items.length === 0) {
      return {
        itemCount: 0,
        subtotal: 0,
        tax: 0,
        deliveryFee: 0,
        discount: 0,
        total: 0,
        promoCode
      };
    }

    let discount = 0;
    if (promoCode === 'WELCOME10') {
      discount = this.roundCurrency(subtotal * 0.1);
    }

    let deliveryFee = 0;
    if (fulfillment === 'delivery') {
      const qualifiesFree =
        subtotal >= FREE_DELIVERY_THRESHOLD || promoCode === 'FREEDEL';
      deliveryFee = qualifiesFree ? 0 : BASE_DELIVERY_FEE;
    }

    const taxableAmount = Math.max(0, subtotal - discount);
    const tax = this.roundCurrency(taxableAmount * TAX_RATE);
    const total = this.roundCurrency(taxableAmount + tax + deliveryFee);

    return {
      itemCount,
      subtotal,
      tax,
      deliveryFee,
      discount,
      total,
      promoCode
    };
  }

  private buildCartItemId(
    menuId: string,
    spice?: string,
    addOns: CustomizationOption[] = [],
    notes?: string
  ): string {
    const addOnIds = addOns.map((a) => a.id).join(',');
    const cleanNotes = (notes || '').trim().toLowerCase();
    return `${menuId}|${spice || ''}|${addOnIds}|${cleanNotes}`;
  }

  private commitCart(items: CartItem[]): void {
    this.itemsSubject.next(items);
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }

  private loadCart(): CartItem[] {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  }

  private loadPromo(): string | undefined {
    try {
      return localStorage.getItem(PROMO_STORAGE_KEY) || undefined;
    } catch {
      return undefined;
    }
  }

  private roundCurrency(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }
}
