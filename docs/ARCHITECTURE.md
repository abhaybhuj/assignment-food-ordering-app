# Architecture & Design Documentation

## 1. Architectural Overview

The application follows a modular, feature-based Angular 15 architecture:

- **Core Layer (`src/app/core/`)**: Singleton services (`providedIn: 'root'`) and domain models.
  - `MenuService`: Loads `assets/data/menu.json` via `HttpClient` and caches the stream with `shareReplay(1)` so navigating between Home and Menu incurs zero duplicate network requests.
  - `CartService`: Manages cart items, fulfillment type (`delivery` | `pickup`), and promo codes using RxJS `BehaviorSubject`s synchronized with `localStorage`. Exposes a derived `summary$` observable (`combineLatest`) that reactively recalculates item count, subtotal, discount, 8% tax, delivery fee ($3.99 or free over $35 / `FREEDEL` / `pickup`), and final total.
  - `OrderService`: Creates confirmed orders with generated `#ORD-XXXX` identifiers, persists the 20 most recent orders to `localStorage`, and exposes `orders$` for the Order History view.
  - `ItemDetailService`: Coordinates opening and closing the `ItemDetailDialogComponent` from any `FoodCardComponent` without prop-drilling.
- **Shared Layer (`src/app/shared/`)**: Reusable UI components (`HeaderComponent`, `BottomNavComponent`, `FloatingCartBarComponent`, `FoodCardComponent`, `ItemDetailDialogComponent`) and exported PrimeNG modules.
- **Feature Layer (`src/app/features/`)**: Five lazy-loaded Angular modules (`HomeModule`, `MenuModule`, `CartModule`, `CheckoutModule`, `OrdersModule`) configured in `AppRoutingModule` to keep the initial bundle small.

## 2. Mobile-First Responsive Strategy

- **Base (`< 640px`)**: Single-column card grid, horizontal scrollable category & dietary chips, bottom-sheet style item detail dialog (`align-self: flex-end`, rounded top corners), floating cart bar above a 4-tab fixed bottom navigation bar.
- **Tablet (`>= 640px`)**: 2-column food grid, centered modal dialog.
- **Desktop (`>= 992px`)**: 3-column food grid, top navigation bar replaces bottom navigation, 2-column sticky-summary layouts on `/cart` and `/checkout`.

## 3. PWA Configuration

- `ngsw-config.json` precaches `index.html`, `manifest.webmanifest`, compiled JS/CSS bundles, and lazily caches `assets/**` (including `menu.json` and SVG dish illustrations) so previously loaded views and images remain available offline.
- `src/app/app.module.ts` registers `ngsw-worker.js` in production mode (`!isDevMode()`).
