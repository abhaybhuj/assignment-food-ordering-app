import { Component } from '@angular/core';
import { Observable } from 'rxjs';
import { CartService } from '../../../core/services/cart.service';

@Component({
  selector: 'app-bottom-nav',
  templateUrl: './bottom-nav.component.html',
  styleUrls: ['./bottom-nav.component.scss']
})
export class BottomNavComponent {
  readonly itemCount$: Observable<number> = this.cartService.itemCount$;

  constructor(private readonly cartService: CartService) {}
}
