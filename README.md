# e-com-api

REST API for an e-commerce store: users, catalogue, cart, orders and payments.

## Stack

NestJS 12 on Express, Prisma 7 with the `pg` driver adapter, PostgreSQL, JWT access and refresh tokens through passport-jwt, bcrypt for passwords, vitest, oxlint. ES modules throughout, so relative imports carry `.js`.

## Data model (`prisma/schema.prisma`)

- `User`: unique email, bcrypt password, optional first and last name, `Role` of `USER` or `ADMIN`, one stored refresh token
- `Category`: name, unique slug, optional image
- `Product`: name, description, `Decimal(10,2)` price, stock, unique SKU, optional image, `isActive`, belongs to a category
- `Cart` and `cartItem`: a cart row per user with a `checkout` flag; line items hold product, price and quantity
- `Order` and `OrderItem`: unique order number, `Decimal(10,2)` total, `orderStatus` of `PENDING`, `PROCESSING`, `SHIPPED`, `DELIVERED` or `CANCELED`, optional shipping address; line items snapshot the price
- `Payment`: one per order, `statusPayment` of `PENDING`, `COMPLETED`, `FAILED` or `REFUNDED`, amount, currency defaulting to USD, optional method and unique transaction id

One migration so far: `prisma/migrations/20261208134712_init`.

## What works today

`POST /api/v1/auth` registers a user. It rejects a duplicate email with 409, hashes the password with bcrypt, creates the account with role `USER`, and returns an access token (15 minutes, signed with `JWT_ACCESS_SECRET`), a refresh token (7 days, `JWT_REFRESH_SECRET`) and the user without the password. The refresh token is stored as a SHA-256 hash, never in the clear.

`POST /api/v1/auth/refresh` takes the refresh token as a bearer token, checks it against the stored hash, and returns a new access and refresh token pair. The presented token stops working as soon as a pair is issued, because the stored hash is replaced.

A global `ValidationPipe` (defined in `src/common/validation.ts` and installed in `main.ts`) runs the DTOs: unknown fields and invalid values are rejected with a 400 that names the field.

## Next

Catalogue, cart, order and payment modules and their endpoints.

## Running it

```bash
npm install
```

`.env` at the repo root:

```
DATABASE_URL=postgresql://user:pass@host:5432/db
JWT_SECRET=...
JWT_ACCESS_SECRET=...
JWT_REFRESH_SECRET=...
JWT_EXPIRES_IN=900      # seconds, default lifetime for the JwtModule
PORT=3000               # optional, defaults to 3000
NODE_ENV=development    # optional, development logs every Prisma query
```

```bash
npx prisma migrate deploy    # or: npx prisma migrate dev
npm run start:dev            # http://localhost:3000/api/v1
npm run test                 # vitest unit tests
npm run test:e2e
npm run lint                 # oxlint --type-aware
```

Built by [Mahmoud Abdelrahman](https://mahmoudabdalrhmanmohamed.github.io/Portfolio/). GitHub: [MahmoudAbdalrhmanMohamed](https://github.com/MahmoudAbdalrhmanMohamed).
