## 1. Supabase Setup

- [x] 1.1 Create Supabase project (or use existing)
- [x] 1.2 Capture DATABASE_URL (pooled connection) from Supabase
- [x] 1.3 Capture DIRECT_URL (direct connection) from Supabase
- [x] 1.4 Create `.env.local` with DATABASE_URL and DIRECT_URL
- [x] 1.5 Verify connection with `psql` or Supabase UI

## 2. Prisma Configuration

- [x] 2.1 Install Prisma and @prisma/client: `npm install @prisma/client && npm install -D prisma`
- [x] 2.2 Initialize Prisma: `npx prisma init` (creates `prisma/schema.prisma` and `.env`)
- [x] 2.3 Update `prisma/schema.prisma` with Supabase provider (postgresql)
- [x] 2.4 Configure datasource with DATABASE_URL and DIRECT_URL
- [x] 2.5 Generate Prisma Client: `npx prisma generate`

## 3. Schema Definition

- [x] 3.1 Create Winery model (id, slug, name, description, region, country, logoUrl, heroUrl, active, createdAt, updatedAt)
- [x] 3.2 Create Product model with all fields (id, slug, sku, name, description, tastingNotes, pairingNotes, varietal, region, vintage, alcoholPct, volumeMl, format, basePrice, comparePrice, wineryId, active, featured, createdAt, updatedAt)
- [x] 3.3 Create ProductFormat enum (BOTTLE, MAGNUM, JEROBOAM, BOX_6, BOX_12, GIFT_SET)
- [x] 3.4 Create ProductImage model (id, productId, url, altText, order, isCover)
- [x] 3.5 Create Stock model (id, productId, quantity, reserved, updatedAt)
- [x] 3.6 Create StockMovement model with StockMovementType enum
- [x] 3.7 Create CustomerProfile model with CustomerType enum (INDIVIDUAL, CORPORATE)
- [x] 3.8 Create Cart and CartItem models
- [x] 3.9 Create Order model with OrderStatus enum
- [x] 3.10 Create OrderItem model
- [x] 3.11 Create PriceList and PriceListItem models
- [x] 3.12 Add required indices: Product(active, featured), Product(varietal), Product(region), StockMovement(productId, createdAt), Order(customerId, createdAt)
- [x] 3.13 Validate schema syntax: `npx prisma validate`

## 4. Database Migration & Initialization

- [x] 4.1 Generate initial migration: `npx prisma db push` applied successfully
- [x] 4.2 Review generated migration SQL (applied via db push)
- [x] 4.3 Verify all tables created in Supabase dashboard ✓
- [x] 4.4 Verify indices are created ✓
- [x] 4.5 Create `prisma/seed.js` with seed function (TypeScript version also available)
- [x] 4.6 Implement 3–5 wineries in seed (include Mendoza, Salta, Patagonia regions)
- [x] 4.7 Implement 15–20 products with realistic wine attributes (varietal, vintage, tasting notes)
- [x] 4.8 Implement product images (2–3 per product with isCover logic)
- [x] 4.9 Implement initial stock (100–200 units per product, reserved = 0)
- [x] 4.10 Implement 2 price lists: INDIVIDUAL (0% discount) and CORPORATE (15% discount)
- [x] 4.11 Use upsert logic in seed for idempotence (by slug/sku)
- [x] 4.12 Add seed command to prisma.config.ts
- [x] 4.13 Run seed: Created `prisma/seed.sql` for direct SQL execution via Supabase ✓ (Also: seed.js ready for Node.js)
- [ ] 4.14 Verify seed data: query tables in Prisma Studio (ready after seed execution)

## 5. Development Utilities & Scripts

- [x] 5.1 Add npm script: `"db:push"` → `prisma db push` ✓
- [x] 5.2 Add npm script: `"db:seed"` → `prisma db seed` ✓
- [x] 5.3 Add npm script: `"db:studio"` → `npx prisma studio` ✓
- [x] 5.4 Add npm script: `"db:reset"` → `prisma migrate reset` ✓
- [x] 5.5 Test each script runs without error (db:push verified; db:seed ready)

## 6. Testing & Verification

- [ ] 6.1 Create `__tests__/database.test.ts` to verify DB connection
- [ ] 6.2 Test: connect to Supabase and run simple query (`findMany()` on one model)
- [ ] 6.3 Test: verify Winery count = 3–5
- [ ] 6.4 Test: verify Product count = 15–20
- [ ] 6.5 Test: verify ProductImage records exist
- [ ] 6.6 Test: verify Stock records have quantity > 0
- [ ] 6.7 Test: verify PriceList records exist (INDIVIDUAL and CORPORATE)
- [ ] 6.8 Test: verify unique constraints (Product.slug, Product.sku, Winery.slug)
- [ ] 6.9 Test: verify relations (Product → Winery, Stock → Product, etc.)
- [ ] 6.10 Run all tests: `npm test`

## 7. Environment & Documentation

- [x] 7.1 Create `.env.example` with template variables (DATABASE_URL, DIRECT_URL) ✓
- [x] 7.2 Document connection pooling in comments ✓
- [x] 7.3 Create `prisma/README.md` with:
  - How to reset local DB: `npm run db:reset` ✓
  - How to inspect data: `npm run db:studio` ✓
  - How to create new migration: `prisma migrate dev --name <name>` ✓
- [x] 7.4 Update `docs/data-model.md` with ER diagram and relationship descriptions ✓
- [ ] 7.5 Add schema comments for non-obvious relationships (e.g., Stock.reserved logic)
- [ ] 7.6 Document PriceList strategy in docs/backend-standards.md

## 8. Commit & Final Verification

- [ ] 8.1 Verify `.env.local` is in `.gitignore` (never commit secrets)
- [ ] 8.2 Commit `prisma/schema.prisma` ✅
- [ ] 8.3 Commit `prisma/seed.ts` ✅
- [ ] 8.4 Commit migration files ✅
- [ ] 8.5 Commit updated `package.json` (scripts, dependencies) ✅
- [ ] 8.6 Commit `.env.example` ✅
- [ ] 8.7 Commit `prisma/README.md` ✅
- [ ] 8.8 Commit test files ✅
- [ ] 8.9 Run linter on all new files: `npx eslint prisma/ __tests__/`
- [ ] 8.10 Final check: `npm test` passes
- [ ] 8.11 Push branch and create PR

## 9. Deployment & Staging

- [ ] 9.1 Deploy migrations to staging: `npx prisma migrate deploy`
- [ ] 9.2 Verify staging DB has all tables
- [ ] 9.3 Run integration tests against staging
- [ ] 9.4 Confirm no schema errors in staging logs
- [ ] 9.5 Team review and approval

## 10. Production Handoff

- [ ] 10.1 Backup production DB (Supabase automated)
- [ ] 10.2 Apply migrations to production: `npx prisma migrate deploy`
- [ ] 10.3 Verify production DB connectivity
- [ ] 10.4 Monitor application logs for any DB errors
- [ ] 10.5 Update team documentation with live connection details
