# Affiliate Shopping Hub

A full-stack MEAN-style affiliate product discovery app (MongoDB, Express, React, Node.js). It includes a responsive storefront, single affiliate URL per product, product search and filters, featured products, category management, admin authentication, click tracking, and SEO foundations.

## Requirements
- Node.js 20+ and npm
- MongoDB Atlas free cluster or local MongoDB
- A modern browser

## Run locally
1. Create a free MongoDB Atlas cluster at https://www.mongodb.com/atlas/database, create a database user, and allow your development IP in Network Access.
2. Copy `server/.env.example` to `server/.env`; set `MONGODB_URI`, a long random `JWT_SECRET`, `ADMIN_EMAIL`, and a strong `ADMIN_PASSWORD`.
3. Copy `client/.env.example` to `client/.env`.
4. From the project root:
   ```bash
   npm install
   npm run install:all
   npm run dev
   ```
5. Open http://localhost:5173. The API runs at http://localhost:5000.
6. Sign in at `/admin` with the admin credentials from `server/.env`. Add categories first, then add products.

The first successful backend startup creates the initial admin account if it does not already exist. Change the initial password and keep `.env` private.

## Environment
### server/.env
- `MONGODB_URI`: Atlas connection string
- `JWT_SECRET`: long, random secret
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`: initial admin bootstrap credentials
- `CLIENT_URL`: frontend origin(s), comma-separated if needed
- `PORT`: optional; defaults to 5000

### client/.env
- `VITE_API_URL`: API base URL including `/api`

## API overview
| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| GET | `/api/health` | Health check | Public |
| POST | `/api/auth/login` | Admin login | Public |
| GET | `/api/products` | Search/filter/sort/paginate products | Public |
| GET | `/api/products/:id` | Product detail | Public |
| POST | `/api/products` | Create product | Admin |
| PUT | `/api/products/:id` | Update product | Admin |
| DELETE | `/api/products/:id` | Archive product | Admin |
| GET | `/api/categories` | Active categories | Public |
| POST | `/api/categories` | Create category | Admin |
| PATCH | `/api/categories/:id` | Update category | Admin |
| DELETE | `/api/categories/:id` | Delete empty category | Admin |
| POST | `/api/clicks/:productId` | Track click and return affiliate URL | Public |
| GET | `/api/clicks/admin/stats` | Click analytics | Admin |

Admin endpoints require `Authorization: Bearer <JWT>`. Product search accepts `q`, `category`, `featured`, `sort` (`newest`, `popular`, `priceAsc`, `priceDesc`, `title`), `page`, and `limit`.

## Affiliate links and product API integration
Each product stores one `affiliateUrl`. The storefront first calls the click endpoint, which records the event and returns that URL, then opens the retailer in a new tab. Add only affiliate URLs you are authorized to use and follow each affiliate network's disclosure, link-format, and program policies.

The admin UI is the initial product ingestion integration. To connect a retailer/affiliate product API, build a server-side importer that fetches from the provider using credentials stored only in server environment variables, maps provider fields to the Product model, and upserts products. Never expose provider API secrets in `VITE_*` variables or the browser. Retailer APIs may require approval and may not be available on free tiers.

## SEO notes
- Includes a descriptive document title and meta description.
- Product/category URLs are currently client-rendered. For production SEO, add prerendering or server-side rendering (e.g. migrate the React app to a framework with SSR), generate canonical URLs, dynamic product metadata, sitemap.xml, robots.txt, and Product JSON-LD only when accurate product/offer data is available.
- Do not publish stale prices or misleading structured data.

## Free hosting deployment
A practical free/low-cost starter arrangement (provider free tiers and limits can change):
1. **MongoDB Atlas**: create a free shared cluster; copy its connection string.
2. **Render**: create a Web Service from this repository, set Root Directory to `server`, Build Command `npm install`, Start Command `npm start`; add the server environment variables. Set `CLIENT_URL` to the deployed frontend origin.
3. **Vercel**: import the same repository, set Root Directory to `client`, Framework preset Vite, Build Command `npm run build`, Output Directory `dist`; add `VITE_API_URL` with the Render API URL plus `/api`.
4. Update the Render `CLIENT_URL` after the Vercel domain is assigned. Redeploy both services.
5. Test `/api/health`, admin login, product search, and a click event.

Free plans may sleep, have usage caps, or change terms; a production store may need paid hosting. Configure HTTPS, backups, strong credentials, and a custom domain before launch.

## Security and operational checklist
- Keep `.env` files out of source control.
- Use a unique high-entropy JWT secret and strong admin password.
- Restrict MongoDB network access where practical; use least-privilege database credentials.
- Add CSRF strategy if using cookie auth; this starter uses bearer JWT in localStorage. Consider httpOnly secure cookies for a higher-security deployment.
- Consider bot protection, stricter rate limits on click events, click deduplication, audit logs, and privacy/retention rules before scaling.
- Click tracking stores a salted SHA-256 IP hash plus referrer and user-agent. Review local privacy laws and publish a privacy policy. Do not use analytics to identify visitors.
- Add your affiliate disclosure visibly and comply with local advertising and consumer-protection rules.

## Notes / current scope
This is a working starter project, not a turnkey connection to Amazon/Flipkart or any affiliate network. No retailer API credentials, affiliate account, products, or affiliate URLs are bundled. Populate your own catalogue in the admin panel. The UI has a featured-product marker and sort/filter controls; only active products are shown publicly.
