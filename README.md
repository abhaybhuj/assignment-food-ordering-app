# Saffron & Ember — Restaurant Online Ordering Application (PWA)

A modern, **mobile-first Progressive Web Application (PWA)** for online restaurant ordering, built with **Angular 15**, **PrimeNG 15**, **RxJS**, and **LocalStorage** persistence — requiring zero backend server.

- **Live Application**: https://assignment-food-ordering-app.vercel.app/
- **Menu Page**: https://assignment-food-ordering-app.vercel.app/menu
- **GitHub Repository**: https://github.com/abhaybhuj/assignment-food-ordering-app

---

## Key Features

- **Mobile-First App Shell**: Sticky header with live Delivery/Pickup toggle, native-app bottom navigation bar on mobile/tablet, and a floating **"View Cart"** bar.
- **Home Page (`/`)**: Restaurant hero card with ratings, delivery/pickup estimates, promo code banner (`WELCOME10`), scrollable category chips, Chef's Featured items, and Most Popular dishes.
- **Menu Browsing (`/menu`)**: Instant debounced search, horizontal category tabs, dietary filter chips (`Vegetarian`, `Vegan`, `Gluten-Free`, `Spicy`, `Chef Pick`), and responsive food cards with live quantity steppers.
- **Dish Customization Modal**: PrimeNG Dialog styled as a mobile bottom-sheet (and centered modal on desktop) with spice level selection, optional paid add-ons, special instructions, and quantity controls.
- **Shopping Cart (`/cart`)**: Free delivery progress bar ($35 threshold), item quantity adjustments, promo code support (`WELCOME10` for 10% off, `FREEDEL` for free delivery), fulfillment mode toggle, and live tax/total calculation persisted in `localStorage`.
- **Checkout & Order Confirmation (`/checkout`)**: Reactive Form with conditional validation for Delivery vs. Pickup, final order summary review, simulated order submission, and an instant Order Confirmation receipt (`#ORD-XXXX`).
- **Order History (`/orders`)**: Persists placed orders in `localStorage` with one-click **Reorder**.
- **Progressive Web App (PWA)**: Configured with `@angular/service-worker`, `ngsw-config.json`, `manifest.webmanifest`, app icons, and offline-ready local SVG food illustrations.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Angular 15 (`^15.2.0`), TypeScript (`~4.9.4`) |
| UI Components | PrimeNG (`^15.4.1`), PrimeIcons (`^6.0.1`), `saga-orange` theme |
| State & Async | RxJS (`BehaviorSubject`, `combineLatest`, `shareReplay`) |
| Persistence | Browser `localStorage` + static mock JSON (`src/assets/data/menu.json`) |
| PWA | `@angular/pwa` / `@angular/service-worker` |

---

## Project Structure

```text
src/
├── app/
│   ├── core/
│   │   ├── models/            # TypeScript interfaces (MenuItem, CartItem, Order)
│   │   └── services/          # MenuService, CartService, OrderService, ItemDetailService
│   ├── shared/
│   │   ├── components/        # Header, BottomNav, FloatingCartBar, FoodCard, ItemDetailDialog
│   │   └── shared.module.ts
│   ├── features/              # Lazy-loaded route modules
│   │   ├── home/
│   │   ├── menu/
│   │   ├── cart/
│   │   ├── checkout/
│   │   └── orders/
│   ├── app-routing.module.ts
│   └── app.module.ts
├── assets/
│   ├── data/menu.json         # Restaurant metadata, 7 categories, 17 menu items
│   ├── icons/                 # PWA manifest icons (72x72 to 512x512)
│   └── images/food/           # Offline-safe SVG dish illustrations
├── manifest.webmanifest
└── styles.scss                # Design tokens & responsive layout utilities
```

---

## Getting Started

### Prerequisites

- **Node.js** (v16+ recommended; tested with npm 11+)
- **Angular CLI** (`npx ng`)

### Installation

```bash
npm install --legacy-peer-deps
```

### Development Server

```bash
npm start
```

Open `http://localhost:4200/` in your browser. Use Chrome DevTools Device Toolbar (`Ctrl+Shift+M`) to preview the mobile-first layout.

### Production Build (with PWA Service Worker)

```bash
npm run build
```

Build output is generated in `dist/restaurant-ordering-app/`.

### Testing PWA Locally

Service workers only register in production builds served over HTTP/HTTPS:

```bash
npm run build
npx http-server -p 8080 -c-1 dist/restaurant-ordering-app
```

Open `http://localhost:8080` and inspect **Application > Service Workers** and **Manifest** in Chrome DevTools.

### Running Unit Tests

```bash
npm test
```

---

## Deployment Guide (Public Hosting)

Because this is a static Angular SPA + PWA with no backend required, you can deploy `dist/restaurant-ordering-app` to any static host:

- **Vercel**: Connect your GitHub repo, set Build Command to `npm run build`, Output Directory to `dist/restaurant-ordering-app`, and add a rewrite rule so all routes fall back to `index.html`.
- **Netlify**: Set Build Command to `npm run build`, Publish Directory to `dist/restaurant-ordering-app`, and add `_redirects` (`/* /index.html 200`).
- **Firebase Hosting**: Run `firebase init hosting` pointing to `dist/restaurant-ordering-app` with SPA rewrite enabled, then `firebase deploy`.

---

## Promo Codes for Testing

- `WELCOME10` — Applies a 10% discount to the order subtotal.
- `FREEDEL` — Waives the $3.99 delivery fee.
