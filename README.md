# Store Rating Platform

Full-stack app: Express + Prisma (PostgreSQL/MySQL) backend, React (Vite + Tailwind) frontend.
Three roles: System Administrator, Normal User, Store Owner — single login, JWT-based RBAC.

## 1. Backend setup

```bash
cd backend
npm install
cp .env.example .env
# edit .env: set DATABASE_URL to your Postgres/MySQL instance, and a JWT_SECRET
npx prisma migrate dev --name init   # creates tables
npm run seed                         # creates demo admin/owner/user + 1 store
npm run dev                          # starts on http://localhost:5000
```

Demo accounts created by `npm run seed`:
| Role | Email | Password |
|---|---|---|
| Admin | admin@example.com | Admin@1234 |
| Store Owner | owner@example.com | Owner@1234 |
| Normal User | user@example.com | User@1234 |

To use MySQL instead of PostgreSQL: in `prisma/schema.prisma` change `provider = "postgresql"` to `provider = "mysql"`, and set `DATABASE_URL` to a `mysql://...` connection string.

## 2. Frontend setup

```bash
cd frontend
npm install
npm run dev      # starts on http://localhost:5173, proxies /api to localhost:5000
```

## 3. What's implemented

- Single `/api/auth/login` endpoint for all three roles; JWT contains `userId` + `role`.
- Public `/api/auth/signup` for Normal User self-registration.
- `PATCH /api/auth/update-password` for any logged-in user.
- Admin: dashboard stats, create users (Admin/Normal), create stores (with new or existing owner), list+search+sort+filter users and stores, view user detail (with rating if Store Owner).
- Normal User: search stores by name/address, view overall + own rating, submit/modify 1-5 star rating (upsert).
- Store Owner: dashboard with average rating and full list of raters.
- Validation enforced server-side (express-validator) and mirrored client-side: Name 20-60 chars, Address ≤400 chars, Password 8-16 chars with 1 uppercase + 1 special char, standard email format, rating integer 1-5.
- Passwords hashed with bcrypt (10 salt rounds). Role-based middleware guards every protected route.

## 4. Project structure

See `backend/src` (config, controllers, middleware, routes) and `frontend/src` (api, components, context, pages) — organized by responsibility as per best practice.

## 5. Deploying

- Backend: any Node host (Render, Railway, Fly.io) + a managed Postgres/MySQL instance (Neon, Supabase, PlanetScale, Railway Postgres).
- Frontend: Vercel/Netlify — set the API base URL (update `axiosInstance.js` baseURL or use an env var + Vite proxy/rewrite) to point at your deployed backend.
