import { CartItem, CartSummary } from './cart.model';

export type FulfillmentType = 'delivery' | 'pickup';

export interface CustomerInfo {
  fullName: string;
  phone: string;
  email: string;
  streetAddress?: string;
  apartment?: string;
  city?: string;
  deliveryNotes?: string;
}

export interface Order {
  orderId: string;
  createdAt: string;
  fulfillmentType: FulfillmentType;
  customer: CustomerInfo;
  items: CartItem[];
  summary: CartSummary;
  estimatedMinutes: number;
  status: 'confirmed' | 'preparing' | 'ready';
}
