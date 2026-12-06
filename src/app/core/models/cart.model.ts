import { CustomizationOption, MenuItem } from './menu-item.model';

export interface CartItem {
  cartItemId: string;
  menuItem: MenuItem;
  quantity: number;
  selectedSpiceLevel?: string;
  selectedAddOns: CustomizationOption[];
  specialInstructions?: string;
  unitPrice: number;
  totalPrice: number;
}

export interface CartSummary {
  itemCount: number;
  subtotal: number;
  tax: number;
  deliveryFee: number;
  discount: number;
  total: number;
  promoCode?: string;
}
