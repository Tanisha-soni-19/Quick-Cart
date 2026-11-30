# QuickCart Upgrade Notes

Implemented in this upgrade:

- Brand field in products, search by brand, and admin add/edit brand.
- Product filters for category, brand, minimum/maximum price, and minimum discount.
- Persistent favorites (localStorage), product-card heart buttons, and a Favorites filter.
- Favorite-category-based recommendation shelf (simple demo recommendation logic).
- Product reviews and star ratings stored on products; average rating/review count update on submission. Reviews are demo-only and are not purchase-verified/authenticated.
- Checkout payment choice: COD, UPI Demo, Card Demo. No real payment processing or card data collection.
- Order tracking auto-refreshes every 5 seconds to show admin status changes.
- Admin dashboard shows each order's customer, address, products/quantities, total, payment choice/status, and can update order status (including confirmation).
- Demo catalogue expanded to 47 items across more categories and brands.
- Seed script changed to upsert catalogue by product name instead of deleting existing products/admins.

## Run

1. Open QuickCart folder in VS Code.
2. Run `npm install` in the root, then `npm install` in `server` and `client` if needed.
3. Ensure `server/.env` is configured from `server/.env.example`; ensure client env is copied from `client/.env.example`.
4. Run `npm run dev` from the root.
5. Open the Vite URL shown in the terminal.
6. Admin demo login defaults are documented in README; change them before any deployment.

## Verification

Backend JS files passed Node syntax checks and frontend source files passed Babel parsing. A full Vite build was not completed in this environment because the extracted Windows node_modules archive lacks the Linux Rollup optional binary; install dependencies on your Windows machine with `npm install` to rebuild correctly.

## Limitations / production hardening

- UPI/card payments are simulations only.
- Reviews are open demo submissions, not authenticated or verified-purchase reviews.
- Recommendations are basic favorite-category matching, not a trained recommendation model.
- Tracking is polling-based (5 seconds), not WebSocket-based.
- Admin defaults are for academic demonstration; use a strong password and secret before deployment.
