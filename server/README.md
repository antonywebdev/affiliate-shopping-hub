# Affiliate Shopping Hub — updated server

This backend adopts the supplied reference ZIP's organization: database-backed JWT middleware, role checks, model/controller separation, a central router, admin dashboard endpoints, request validation, and centralized error handling. It preserves the current React frontend's API response contract.

## Run
Copy `.env.example` to `.env`, set `MONGODB_URI`, a unique `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `CLIENT_URL`; then run `npm install` and `npm run dev`.

The first backend start creates the admin account if the email does not already exist. Public registration always creates a customer; it cannot assign an admin role.

## API routes
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/products?q=&category=&featured=&sort=&page=&limit=`
- `GET /api/products/:id`
- Admin: `POST/PUT/DELETE /api/products`
- `GET /api/categories`; admin: `POST/PATCH/DELETE /api/categories`
- `POST /api/clicks/:productId` — records a click and returns the one affiliate URL
- Admin: `GET /api/clicks/admin/stats`, `GET /api/admin/dashboard`, `GET /api/admin/customers`

Protected routes use `Authorization: Bearer <JWT>`.

## Why reference Cart, Order and Razorpay modules are not copied
This site redirects shoppers to the merchant using each product's single affiliate URL. The merchant controls checkout, payment, shipping, stock and fulfilment. A local cart/order/payment backend would incorrectly imply that this affiliate site accepts and fulfils purchases. Those modules only make sense if the product is changed into a marketplace that processes its own orders.
