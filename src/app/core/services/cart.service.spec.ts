import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { MenuItem } from '../models/menu-item.model';
import { CartService } from './cart.service';

describe('CartService', () => {
  let service: CartService;

  const sampleItem: MenuItem = {
    id: 'pz-1',
    name: 'Margherita Di Bufala',
    categoryId: 'pizza',
    description: 'San Marzano tomato & buffalo mozzarella',
    price: 16.0,
    image: 'assets/images/food/pizza.svg',
    rating: 4.9,
    reviewCount: 100,
    prepTimeMins: 15,
    calories: 780,
    dietary: ['veg']
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(CartService);
  });

  it('should add items and compute delivery summary', async () => {
    service.addToCart(sampleItem, 1);
    const summary = await firstValueFrom(service.summary$);
    expect(summary.itemCount).toBe(1);
    expect(summary.subtotal).toBe(16);
    expect(summary.deliveryFee).toBe(3.99);
    expect(summary.tax).toBe(1.28);
    expect(summary.total).toBe(21.27);
  });

  it('should waive delivery fee when pickup is selected', async () => {
    service.addToCart(sampleItem, 1);
    service.setFulfillmentType('pickup');
    const summary = await firstValueFrom(service.summary$);
    expect(summary.deliveryFee).toBe(0);
    expect(summary.total).toBe(17.28);
  });

  it('should apply WELCOME10 promo code for 10% off', async () => {
    service.addToCart(sampleItem, 2);
    const res = service.applyPromoCode('welcome10');
    expect(res.valid).toBeTrue();
    const summary = await firstValueFrom(service.summary$);
    expect(summary.discount).toBe(3.2);
  });
});
