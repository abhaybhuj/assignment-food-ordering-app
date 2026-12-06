import { Component } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Observable, combineLatest, filter, map, startWith } from 'rxjs';
import { CartSummary } from '../../../core/models/cart.model';
import { CartService } from '../../../core/services/cart.service';

@Component({
  selector: 'app-floating-cart-bar',
  templateUrl: './floating-cart-bar.component.html',
  styleUrls: ['./floating-cart-bar.component.scss']
})
export class FloatingCartBarComponent {
  private readonly hiddenRoute$: Observable<boolean> = this.router.events.pipe(
    filter((event): event is NavigationEnd => event instanceof NavigationEnd),
    map((event) => event.urlAfterRedirects),
    startWith(this.router.url),
    map((url) => url.startsWith('/cart') || url.startsWith('/checkout'))
  );

  readonly viewState$: Observable<{ visible: boolean; summary: CartSummary }> = combineLatest([
    this.cartService.summary$,
    this.hiddenRoute$
  ]).pipe(
    map(([summary, isHiddenRoute]) => ({
      visible: summary.itemCount > 0 && !isHiddenRoute,
      summary
    }))
  );

  constructor(
    private readonly cartService: CartService,
    private readonly router: Router
  ) {}
}
