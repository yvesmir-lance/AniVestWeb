# AniVest

Full-stack procurement web app for AniVest: institutional buyers can post weekly produce requests, compare cooperative quotes, confirm orders, and track deliveries/receipts. Admins manage cooperative accreditation, buyer accounts, fulfillment, and audit logs.

## Stack

- Frontend: React + Vite
- Backend: Express (Vercel serverless function)
- Database: Postgres (`DATABASE_URL`) for production; embedded PGlite for local dev fallback
- Auth: email/password with signed HttpOnly session cookie

## Accounts / Roles

- **Buyer (user)**: register, sign in, post requests, compare quotes, confirm orders, track own orders/receipts.
- **Seller (cooperative)**: self-service co-op portal ? manage live farmgate catalog and stock, monitor buyer demand, and advance dispatches from harvest to transit.
- **Admin**: verify/suspend accounts, accredit cooperatives, manage seller/buyer/admin accounts, advance deliveries, view audit-ready receipts and activity log.

On first database initialization (when there are no users), demo accounts are seeded:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@anivest.ph` (or `ADMIN_EMAIL`) | `AniVestAdmin2026!` (or `ADMIN_PASSWORD`) |
| Buyer | `buyer@zcmc.gov.ph` | `BuyerZcmc2026!` |
| Seller (Upland Co-op) | `seller@anivest.ph` | `SellerUpland2026!` |
| Seller (East Coast) | `eastcoast@anivest.ph` | `SellerEast2026!` |

Seller accounts are also created idempotently for existing databases that already have the seeded cooperatives. Change credentials via the admin portal or env vars before first production init.

## Local development

```bash
npm install
npm run dev:full
```

This runs:
- API on `http://localhost:3001`
- Vite web app on `http://localhost:5173` (proxies `/api` to the API)

If you only want the frontend:

```bash
npm run dev
```

### Local database

- With no `DATABASE_URL`, the server uses embedded PGlite stored in `./.data/anivest-pg`.
- To use Postgres locally, set `DATABASE_URL` in your environment.

## Deploy to Vercel

1. Push this project to GitHub.
2. Import the repo in Vercel.
3. Add a Postgres database (Vercel Postgres / Neon). Vercel will provide `DATABASE_URL` (or set it manually).
4. Set environment variables:
   - `DATABASE_URL` = your Postgres connection string (**required on Vercel**)
   - `AUTH_SECRET` = long random secret (**required**)
   - `ADMIN_EMAIL` = initial admin email (optional, used only on first DB init)
   - `ADMIN_PASSWORD` = initial admin password (optional, used only on first DB init)
5. Deploy.

`vercel.json` is included:
- builds the Vite app to `dist`
- routes `/api/*` to the serverless Express function (`api/[...path].js`)
- SPA fallback to `index.html`

## Environment variables

See `.env.example`.

```env
DATABASE_URL=
AUTH_SECRET=
ADMIN_EMAIL=admin@anivest.ph
ADMIN_PASSWORD=AniVestAdmin2026!
```

## API (summary)

- `POST /api/auth/register` buyer registration
- `POST /api/auth/login` / `POST /api/auth/logout` / `GET /api/auth/me`
- `GET/POST/PATCH /api/cooperatives`
- `GET/POST /api/requests`, `POST /api/requests/:id/confirm`
- `GET /api/orders`, `PATCH /api/orders/:id/advance`
- `GET /api/admin/overview`, `GET/POST/PATCH /api/admin/users`

## Notes

- Production on Vercel requires a real Postgres `DATABASE_URL` (serverless filesystem is ephemeral).
- New buyer registrations are created as `Pending Verification`; admins can verify/suspend in the Accounts & Audit tab.
