import { Component, OnDestroy, OnInit } from '@angular/core';
import { MessageService } from 'primeng/api';
import { Subscription } from 'rxjs';
import { CustomizationOption, MenuItem } from '../../../core/models/menu-item.model';
import { CartService } from '../../../core/services/cart.service';
import { ItemDetailService } from '../../../core/services/item-detail.service';

@Component({
  selector: 'app-item-detail-dialog',
  templateUrl: './item-detail-dialog.component.html',
  styleUrls: ['./item-detail-dialog.component.scss']
})
export class ItemDetailDialogComponent implements OnInit, OnDestroy {
  visible = false;
  item: MenuItem | null = null;
  quantity = 1;
  selectedSpiceLevel?: string;
  selectedAddOns: CustomizationOption[] = [];
  specialInstructions = '';

  private sub?: Subscription;

  constructor(
    private readonly itemDetailService: ItemDetailService,
    private readonly cartService: CartService,
    private readonly messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.sub = this.itemDetailService.selectedItem$.subscribe((item) => {
      this.item = item;
      this.visible = !!item;
      this.quantity = 1;
      this.selectedSpiceLevel = item?.spiceLevels?.[0];
      this.selectedAddOns = [];
      this.specialInstructions = '';
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  get computedTotal(): number {
    if (!this.item) {
      return 0;
    }
    const addOnSum = this.selectedAddOns.reduce((sum, ao) => sum + ao.price, 0);
    return (this.item.price + addOnSum) * this.quantity;
  }

  onHide(): void {
    this.itemDetailService.close();
  }

  changeQty(delta: number): void {
    this.quantity = Math.max(1, this.quantity + delta);
  }

  addToCart(): void {
    if (!this.item) {
      return;
    }
    this.cartService.addToCart(
      this.item,
      this.quantity,
      this.selectedSpiceLevel,
      this.selectedAddOns,
      this.specialInstructions
    );
    this.messageService.add({
      severity: 'success',
      summary: 'Added to Cart',
      detail: `${this.quantity} × ${this.item.name}`,
      life: 2000
    });
    this.onHide();
  }
}
