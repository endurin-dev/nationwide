# Dynamic Commerce Platform

A runnable single-vendor e-commerce starter based on the supplied architecture: Next.js App Router, TypeScript, PostgreSQL, Prisma, dynamic categories/attributes, products, storefront, cart, checkout, inventory decrement, orders and admin dashboard.

## Requirements
- Node.js 20.9+
- PostgreSQL 15+ installed directly on Windows (Docker is not required)
- VS Code

## Quick start (Windows PowerShell)

1. Extract the ZIP and open the `dynamic-commerce-platform` folder in VS Code.
2. Copy `.env.example` to `.env` and change the admin password and AUTH_SECRET.
3. Install PostgreSQL for Windows from https://www.postgresql.org/download/windows/ . During setup, remember the password you assign to the `postgres` database user and keep the default port `5432` unless you have changed it. You can use pgAdmin (included with the installer) to create a database named `commerce`.

   In `.env`, set `DATABASE_URL` to match your local PostgreSQL username and password. For example:

   ```env
   DATABASE_URL="postgresql://postgres:YOUR_POSTGRES_PASSWORD@localhost:5432/commerce?schema=public"
   ```

   Replace `YOUR_POSTGRES_PASSWORD` with the password you created during PostgreSQL installation.

4. Install packages:

   ```powershell
   npm install
   ```

5. Create the database tables and seed demo data:

   ```powershell
   npx prisma migrate dev --name init
   npm run db:seed
   ```

6. Start the app:

   ```powershell
   npm run dev
   ```

7. Open:
   - Storefront: http://localhost:3000
   - Admin: http://localhost:3000/admin/login

Default credentials are read from `.env`:
- Email: `admin@example.com`
- Password: `ChangeThisPassword123!`

Change these before using the app beyond local development.

## Included modules
- Responsive storefront home, category and product pages
- Nested category creation
- Global/category-linked attribute definitions
- Product catalogue with JSON attribute values and Deals/New Arrival flags
- Admin-managed homepage banner carousel with upload, ordering and active controls
- Uploaded product and category images, normalized to square WebP; uploaded banners are optimized to a wide WebP format
- Product images support adjustable priority
- Browser cart and server-priced checkout
- Product-level shipping weights and allowed payment methods, enforced against the full cart at checkout
- Admin-managed delivery rates by province and non-overlapping weight bands
- Customer and address records
- Order management and status changes
- Stock decrement in a database transaction
- Admin session cookie
- PostgreSQL schema and sample seed data (local PostgreSQL; no Docker)
- API routes for categories, products, orders and checkout

## Important implementation notes / current boundaries
This is a complete runnable foundation/MVP, not a fully audited Shopify replacement. The supplied blueprint also describes features that need additional implementation and external merchant credentials:
- PayHere / OnePay live card, LankaQR, JustPay, Koko and mobile-wallet integrations are **not enabled**. Checkout currently supports COD and manual bank-transfer order recording only. Product payment restrictions apply to these supported methods. Do not represent a bank-transfer order as paid until manually verified.
- Customer registration/login, customer order history, password reset, reviews, wishlists, coupons, courier integrations, email/WhatsApp notifications, bulk imports, analytics, rich text blocks, product variants, barcode workflows and returns are not implemented in this starter.
- Product attributes are stored as JSON and entered in the admin JSON field. Attribute definitions are stored centrally and shown in the product editor as a reference list; automatic dynamic field rendering, inherited attributes and category-driven filters are next development tasks.
- Uploaded images are stored under `public/uploads`; include this folder in deployment backups and use persistent storage when deploying to ephemeral hosts.
- Add rate limiting, CSRF review, audit logs, automated backups, monitoring, privacy/legal pages and security testing before production.

## Useful commands
```bash
npm run dev
npm run build
npx prisma studio
npx prisma migrate dev
npm run db:seed
```

## Deploying
For production, use managed PostgreSQL or a secured PostgreSQL server, set production environment variables, run `npx prisma migrate deploy`, then `npm run build` and `npm run start` behind HTTPS/Nginx. Never commit `.env`.
