# Affiliate Shopping Hub (MEAN)

A single-link affiliate product discovery app built with Angular, Express, Node.js and MongoDB. It includes product/category management, JWT-protected admin endpoints, featured products, search/filter/pagination, click tracking, SEO metadata, sitemap/robots routes, and responsive UI.

## Requirements
- Node.js 20.19+ (or a version supported by your Angular CLI)
- MongoDB local or MongoDB Atlas free cluster
- npm

## Quick start
1. Create a MongoDB database (local `mongodb://127.0.0.1:27017/affiliate_shopping_hub` or Atlas).
2. `cd server && cp .env.example .env`; set `MONGO_URI`, a long random `JWT_SECRET`, and `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
3. `npm install && npm run seed && npm run dev` (API on http://localhost:5000).
4. In another terminal: `cd client && npm install && npm start` (Angular on http://localhost:4200).
5. Sign in at `/admin/login` using the seeded admin credentials. Change the default password immediately.

## API overview
- `GET /api/health`
- `GET /api/products?search=&category=&minPrice=&maxPrice=&featured=&sort=&page=&limit=`
- `GET /api/products/:slug`
- `GET /api/categories`
- `GET /api/track/:id` — records click and redirects to the single affiliate URL
- `POST /api/auth/login`, `GET /api/auth/me`
- Admin (Bearer JWT): `POST/PUT/DELETE /api/products`, `POST/PUT/DELETE /api/categories`, `GET /api/admin/dashboard`, `GET /api/admin/clicks`
- `GET /sitemap.xml`, `GET /robots.txt`

## Product fields
`name`, `slug`, `description`, `price`, `salePrice`, `image`, `affiliateUrl`, `category`, `brand`, `featured`, `isActive`, `tags`. One affiliate URL is stored per product. Clicks are logged before redirect. Affiliate links should be disclosed clearly on the public site and comply with the relevant affiliate programme's terms.

## Free-tier deployment
- Database: MongoDB Atlas M0 (availability/limits depend on region and current Atlas terms).
- API: Render free web service or another free Node host. Set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `NODE_ENV=production`.
- Angular: Cloudflare Pages or Netlify free static hosting. Build with `npm run build`; publish `dist/affiliate-shopping-hub/browser` (Angular CLI output may vary by CLI version). Set API base URL in `client/src/environments/environment.prod.ts` before building.
- Configure CORS `CLIENT_URL` to the exact deployed frontend origin. Free hosts may sleep or impose usage limits; availability and quotas can change.

## Security notes
JWT admin authentication, bcrypt password hashing, helmet, rate limiting, input validation, safe update allowlists, centralized error handling, and environment-based secrets are included. Use HTTPS in production, rotate secrets, configure backups, and do not expose `.env`.

## Reference middleware adaptation
The Express authentication/admin middleware, security headers, CORS allowlist, rate limiting, database connection and centralized error handling follow the structure supplied in `middleware.zip`, adapted for this affiliate catalogue (no cart, order or payment modules are required).


### JWT authentication note

The login controller and protected-route middleware now import the same `server/src/config/jwtSecret.js` value from `JWT_SECRET`. Keep one `JWT_SECRET` in `server/.env`, restart the API after changing it, then sign out and sign in again to issue a fresh token. Never commit your real `.env` file.
