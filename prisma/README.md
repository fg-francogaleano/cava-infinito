# Database Setup & Migration Guide

## Quick Start

### Prerequisites
- Supabase project with credentials (DATABASE_URL, DIRECT_URL)
- `.env.local` configured with connection strings

### Initial Setup

```bash
# 1. Schema is already synced to Supabase
npm run db:push

# 2. (Optional) Run seed to populate with sample data
npm run db:seed

# 3. Inspect data with Prisma Studio
npm run db:studio
```

---

## Database Schema Overview

The Prisma schema in `prisma/schema.prisma` models a premium wine e-commerce platform with:

### Core Models
- **Winery** — Wine producers/bodega
- **Product** — Wine SKU (specific wine, vintage, format)
- **ProductImage** — Gallery photos per product
- **Stock** — Inventory tracking with reservation system
- **StockMovement** — Audit trail of all stock changes

### Customer & Order Management
- **CustomerProfile** — Extended Supabase Auth user with profile info
- **Cart** — Shopping cart for authenticated and guest users
- **CartItem** — Individual items in cart
- **Order** — Completed purchase record
- **OrderItem** — Line items within order

### Pricing
- **PriceList** — Price tiers (INDIVIDUAL, CORPORATE, CUSTOM)
- **PriceListItem** — Per-product price overrides and bulk discounts

---

## Development Workflows

### Reset Local Database
```bash
# WARNING: Destructive — deletes all data and recreates schema
npm run db:reset
```

This command:
1. Drops all tables
2. Re-applies migrations
3. Runs seed script (if configured)

### Create a New Migration
```bash
npx prisma migrate dev --name <descriptive-name>
```

Example:
```bash
npx prisma migrate dev --name add-product-reviews
```

### View Schema in Prisma Studio
```bash
npm run db:studio
```

Opens http://localhost:5555 for visual data inspection.

---

## Seed Data

The seed script at `prisma/seed.js` creates realistic test data:

- **Wineries**: 5 regions (Mendoza, Salta, Patagonia, Luján de Cuyo, International)
- **Products**: 7 wines with full attributes (varietal, vintage, tasting notes, pricing)
- **Images**: 2-3 per product
- **Stock**: 100-250 units per product
- **Price Lists**: INDIVIDUAL (0% discount) and CORPORATE (15% discount)
- **Bulk Discount**: Special pricing for corporate bulk orders

### Run Seed Manually

**Option 1: Via npm (Node.js)**
```bash
npm run db:seed
```

**Option 2: Via SQL (Recommended for current version)**
1. Open Supabase Dashboard: https://supabase.com/dashboard
2. Navigate to SQL Editor
3. Create new query
4. Copy contents of `prisma/seed.sql`
5. Execute query

The seed uses `upsert` logic, so it's safe to run multiple times.

**Option 3: Via psql (Command Line)**
```bash
psql postgresql://postgres:PASSWORD@db.PROJECT_REF.supabase.co:5432/postgres -f prisma/seed.sql
```

---

## Connection Details

### DATABASE_URL (Pooled Connection)
- For runtime queries in tRPC endpoints
- Uses PgBouncer connection pooling (port 6543)
- Configurable connection limits for Vercel Functions

### DIRECT_URL (Direct Connection)
- For Prisma migrations only
- Direct PostgreSQL connection (port 5432)
- No connection pooling

### Environment Variables
```env
# .env.local
DATABASE_URL=postgresql://postgres:<password>@db.<project-ref>.supabase.co:6543/postgres
DIRECT_URL=postgresql://postgres:<password>@db.<project-ref>.supabase.co:5432/postgres
```

Never commit `.env.local` — it contains secrets.

---

## Troubleshooting

### Migration Fails
```
Error: P1013: The provided database string is invalid
```
- Verify DATABASE_URL and DIRECT_URL in `.env.local`
- Check Supabase project is active
- Ensure password doesn't contain special characters requiring escaping

### Seed Fails to Connect
```
Error: P1001: Can't reach database server
```
- Verify `.env.local` is loaded: `echo $DATABASE_URL`
- Check Supabase is accessible from your network
- Verify firewall/VPN isn't blocking PostgreSQL ports

### Prisma Studio Won't Open
```
Port 5555 already in use
```
- Kill existing Prisma Studio: `npx lsof -ti:5555 | xargs kill -9`
- Or run on different port: `npx prisma studio --port 5556`

---

## Best Practices

### When Adding New Fields
1. Update `prisma/schema.prisma`
2. Run `npx prisma migrate dev --name <name>`
3. Commit migration file to version control
4. Push to staging/production with `npx prisma migrate deploy`

### Data Integrity
- Foreign key constraints enforced at DB level
- Row Level Security (RLS) enabled on `CustomerProfile` and `Order` tables
- Unique constraints on slugs and SKUs
- Indices on frequently queried columns for performance

### Performance Monitoring
- Monitor slow queries: enable query logging in `.env`
- Use Prisma Studio to inspect query plans
- Check Supabase dashboard for connection usage

---

## Next Steps

- [ ] Run `npm run db:seed` to populate sample data
- [ ] Inspect data with `npm run db:studio`
- [ ] Begin tRPC endpoint development using Prisma Client
- [ ] Implement pricing service (see `docs/backend-standards.md`)
- [ ] Add authentication integration with Supabase Auth

For more details on backend standards, see [Backend Standards](../backend-standards.md).
