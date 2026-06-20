# PUREVIBE Water Delivery App — PRD

## Vision
Premium water delivery mobile app with a cinematic dark navy + aqua glassmorphism aesthetic. Customers browse PureVibe bottles (250ml/500ml/1L/20L jar), order via COD or WhatsApp, and track delivery. Admins manage orders, statuses, customers and view sales.

## Core Flows
1. **Splash** → animated PUREVIBE branding (auto-advances to Home).
2. **Home (tab)** — hero banner, 4-product glassmorphic grid, cart badge, pull-to-refresh.
3. **Product Details** — cinematic image, glass bottom sheet, qty selector, sticky Add-to-Cart.
4. **Cart (tab)** — items, qty +/-, totals, sticky checkout button.
5. **Checkout** — delivery form (name/mobile/address), COD button, WhatsApp order button (opens wa.me with prefilled order summary).
6. **Order Success** — animated confirmation with order ID.
7. **Orders (tab)** — order history filtered by saved mobile, status pills.
8. **Profile (tab)** — edit profile, admin sign-in entry.
9. **Admin Login** — username/password gated.
10. **Admin Panel** — Dashboard (metrics), Orders (list + status sheet), Customers tab.

## Stack
- **Frontend**: Expo SDK 54, expo-router file-routing, expo-blur (glass), expo-image, expo-linear-gradient, react-native-reanimated.
- **Backend**: FastAPI + MongoDB (motor).
- **Storage**: AsyncStorage for cart, profile, admin flag.

## Backend Endpoints (all `/api/*`)
- `GET /products`, `GET /products/{id}`
- `POST /orders`, `GET /orders?mobile=...`, `GET /orders/{id}`, `PATCH /orders/{id}/status`
- `POST /customers`, `GET /customers`, `GET /customers/{mobile}`
- `POST /admin/login`, `GET /admin/metrics`

## Admin Credentials (seeded)
- `admin` / `purevibe123`

## Configuration
- WhatsApp business number is a placeholder (`+919999999999`) in `src/theme.ts` — replace with real number before launch.
- Sample pricing: 250ml ₹10, 500ml ₹20, 1L ₹40, 20L Jar ₹80.
