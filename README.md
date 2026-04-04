# Finance Data Processing and Access Control Backend

Backend assignment project for finance data processing, role-based access control (RBAC), and dashboard analytics.

## Tech Stack
- Node.js
- TypeScript
- Express.js
- PostgreSQL (Neon)
- Prisma ORM
- Zod
- JWT + cookie-based authentication

## Implemented Features
- Authentication:
  - Register, login, logout
  - bcrypt password hashing
  - JWT in httpOnly cookie
- RBAC:
  - Roles: `VIEWER`, `ANALYST`, `ADMIN`
  - Route-level role guards
- User Management (Admin):
  - `GET /api/users`
  - `POST /api/users`
  - `PATCH /api/users/:id`
- Financial Records:
  - Create, list, update, soft delete
  - Filtering, sorting, pagination
  - Controlled deleted records visibility (`includeDeleted`)
- Dashboard:
  - Summary (`income`, `expense`, `net`)
  - Category totals
  - Trends (day/week/month buckets)

## Project Structure
- `src/controllers`
- `src/services`
- `src/routes`
- `src/middlewares`
- `src/validators`
- `src/utils`
- `src/config`
- `src/prisma`
- `prisma/schema.prisma`

## Setup
1. Install dependencies:
```bash
npm install
```

2. Configure environment:
- copy `.env.example` to `.env`
- fill database and auth values

3. Generate Prisma client:
```bash
npm run prisma:generate
```

4. Run migrations:
```bash
npm run prisma:migrate -- --name init
```

5. Seed sample data:
```bash
npm run db:seed
```

6. Start dev server:
```bash
npm run dev
```

## Scripts
- `npm run dev`
- `npm run build`
- `npm run typecheck`
- `npm run prisma:generate`
- `npm run prisma:migrate`
- `npm run prisma:studio`
- `npm run db:seed`

## Authentication
Auth is cookie-based:
- Cookie name: `AUTH_COOKIE_NAME` (default `access_token`)
- Cookie flags: `httpOnly`, `sameSite=lax`, `secure` in production

Endpoints:
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`

## API Response Format
Success:
```json
{
  "success": true,
  "message": "...",
  "data": {}
}
```

Error:
```json
{
  "success": false,
  "message": "...",
  "errors": []
}
```

## Status Code Convention
- `200` OK
- `201` Created
- `400` Validation error / bad request
- `401` Unauthenticated
- `403` Forbidden
- `404` Not found
- `409` Conflict (e.g. duplicate email)
- `500` Internal server error

## RBAC Matrix
- Viewer:
  - Dashboard read
- Analyst:
  - Records read
  - Dashboard read
- Admin:
  - User management
  - Record create/update/delete
  - Records read
  - Dashboard read
  - Can request `includeDeleted=true`

## API Reference

### Health
- `GET /api/health`

### Users (Admin)
- `GET /api/users?page=1&limit=10&role=ADMIN&status=ACTIVE&search=aditya`
- `POST /api/users`
- `PATCH /api/users/:id`

### Records
- `GET /api/records?page=1&limit=10&type=INCOME&category=Food&startDate=2026-03-01&endDate=2026-03-31&sortBy=date&sortOrder=desc&includeDeleted=false`
- `POST /api/records`
- `PATCH /api/records/:id`
- `DELETE /api/records/:id` (soft delete)

### Dashboard
- `GET /api/dashboard/summary?startDate=2026-03-01&endDate=2026-03-31`
- `GET /api/dashboard/categories?type=EXPENSE&limit=5`
- `GET /api/dashboard/trends?interval=month&limit=12`

## Sample Seed Credentials
After running `npm run db:seed`:
- Admin:
  - email: `admin@finance.local`
  - password: `Admin@12345`
- Analyst:
  - email: `analyst@finance.local`
  - password: `Analyst@12345`
- Viewer:
  - email: `viewer@finance.local`
  - password: `Viewer@12345`

## Assumptions and Tradeoffs
- Public registration always creates `VIEWER` role.
- Category is kept as string (not normalized) to reduce complexity.
- Soft delete is implemented using `deletedAt`; default list APIs exclude deleted rows.
- `includeDeleted=true` is controlled and admin-only.
- Trends use DB-side date bucketing with Postgres `DATE_TRUNC`.
- This is assignment-focused, not production-hardened (no refresh token rotation, no audit logs, no rate limiting).

## Notes for Evaluation
- Business logic lives in services.
- Validation handled via Zod middleware.
- Aggregations are DB-side (Prisma aggregate/groupBy and SQL bucket query).
- API is testable directly from Postman with cookie auth.