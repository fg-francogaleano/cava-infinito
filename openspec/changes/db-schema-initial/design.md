## Context

The Vinoteca platform is a premium e-commerce application for wine sales serving individual consumers and corporate clients in Argentina and internationally. Currently, there is no persistent data layer. All backend development (tRPC routers, services, pricing logic, inventory management, order workflows) depends on a production-ready PostgreSQL database with a well-designed schema.

The tech stack uses Next.js 14 with tRPC for backend, Prisma as ORM, and Supabase (managed PostgreSQL + Auth) for infrastructure. The team needs to establish this data foundation before beginning any feature development.

**Current State**: No database exists. Backend code cannot be tested or deployed.

**Stakeholders**: Backend developers, frontend developers, DevOps (Supabase administration).

## Goals / Non-Goals

**Goals:**

- Establish a PostgreSQL database in Supabase with proper connection pooling (DATABASE_URL + DIRECT_URL)
- Define a complete, normalized Prisma schema covering all domain models (Winery, Product, Cart, Order, CustomerProfile, PriceList, Stock, etc.)
- Generate and apply the initial migration, creating all tables with indices and constraints
- Populate the database with realistic seed data (5 wineries, 20 products, images, stock, pricing)
- Document the schema with ER diagrams and relationship explanations
- Provide developer workflows for local database management (migrations, seeding, Prisma Studio)

**Non-Goals:**

- Advanced caching layer (Redis configuration — separate change)
- Data encryption at rest (Supabase default SSL/RLS covers initial security)
- Replication or multi-region setup (not needed for MVP)
- Analytics or data warehouse integration

## Decisions

### 1. Supabase for Database Hosting

**Decision**: Use Supabase (managed PostgreSQL + Auth integration + Storage).

**Rationale**: 
- Direct integration with Supabase Auth (JWT sessions, OAuth flows) for customer profiles
- Row Level Security (RLS) for multi-tenant isolation
- Easy local development: connection pooling, Prisma Studio inspection
- Reduces DevOps overhead

**Alternatives Considered**:
- Self-hosted PostgreSQL: More control but requires DevOps overhead; RDS is more expensive
- MongoDB: Doesn't fit relational e-commerce model (orders, inventory, pricing)

### 2. Prisma as ORM

**Decision**: Use Prisma 5.x with TypeScript strict mode.

**Rationale**:
- Type-safe database access (compile-time checks for queries and relations)
- Migration tooling (versions schema, rollbacks)
- Seed script support for dev data
- Prisma Studio for inspection and debugging
- Full alignment with project's TypeScript-first approach

**Alternatives Considered**:
- Raw SQL: No type safety, error-prone
- Drizzle: Newer, less mature ecosystem

### 3. Schema Normalization Strategy

**Decision**: Fully normalized relational schema with computed fields (e.g., Stock.available = quantity - reserved) and service-layer business logic.

**Rationale**:
- Referential integrity enforced at DB level
- Stock movements auditable and reversible
- Pricing model supports corporate discounts, per-product overrides
- Scalable to 10k+ products without performance degradation

**Alternatives Considered**:
- Denormalized (embedded docs): Easier initially, harder to maintain consistency
- JSONB fields for flexible attributes: Sacrifices type safety and query efficiency

### 4. Two-Tier Pricing Model

**Decision**: Base prices in Product.basePrice; corporate/custom discounts in PriceList + PriceListItem.

**Rationale**:
- Separates base catalog pricing from customer-specific deals
- Supports tiered discounts (e.g., bulk volume discounts via minQuantity/maxQuantity)
- Easy to query: no runtime calculations, all discount logic in pricing service
- Audit trail: PriceList history (createdAt, updatedAt)

**Alternatives Considered**:
- Discounts in Order/OrderItem: Can't preview prices before adding to cart
- Dynamic pricing via external service: Latency and dependency risk

### 5. Stock Reservation Model

**Decision**: Stock has quantity (total) and reserved (held by pending orders); available = quantity - reserved. StockMovement tracks all changes (audit log).

**Rationale**:
- Prevents overselling: available stock can't go negative
- Reversible operations: UNRESERVATION on failed payment
- Audit trail: every stock change is recorded with reason and order link
- Supports multi-currency checkout (reserve when cart is finalized, release on payment failure)

**Alternatives Considered**:
- Only track sales: Can't model pending orders or refunds
- Negative stock allowed: Risk of overselling

### 6. Connection Pooling for Serverless

**Decision**: Use Supabase connection pooling (PgBouncer) with DIRECT_URL for migrations.

**Rationale**:
- Vercel Functions (serverless) need connection pooling to avoid exhausting DB connection limits
- Prisma migrations require direct DB access (DIRECT_URL), not pooled
- Supabase handles both transparently

**Configuration**:
- DATABASE_URL: Pooled connection (for runtime queries via tRPC)
- DIRECT_URL: Direct connection (for Prisma migrations only)

## Risks / Trade-offs

| Risk | Mitigation |
|------|-----------|
| **Data loss during schema changes** | Automated backups via Supabase; test migrations on staging before production |
| **N+1 query problems with Prisma** | Code review + observability (log slow queries); use `select` to avoid overfetching relations |
| **Stock reservation race conditions** | Implement pessimistic locking or unique constraint on (productId, reservationToken) |
| **Seed data conflicts on repeated runs** | Seed script uses `upsert` with slug/sku as unique keys; safe to re-run |
| **Corporate discount miscalculation** | Pricing logic centralized in pricing.service.ts; all routes call it, never calculate independently |

## Migration Plan

### Phase 1: Local Setup (Dev)
1. Create Supabase project, capture DATABASE_URL and DIRECT_URL
2. Configure .env.local with Supabase credentials
3. Generate Prisma migration: `prisma migrate dev --name init`
4. Run seed script: `npm run db:seed`
5. Verify data in Prisma Studio: `npx prisma studio`

### Phase 2: Staging Deployment
1. Apply migration to staging database: `prisma migrate deploy`
2. Run seed (if empty): `npm run db:seed`
3. Run integration tests against staging

### Phase 3: Production Deployment
1. Backup production database (Supabase automated)
2. Apply migration: `prisma migrate deploy` (idempotent)
3. No seed data on production (real data only)
4. Verify connectivity: run health check query from API

**Rollback Strategy**: Supabase point-in-time restore; Prisma migrations are reversible (each has a `down` section).

## Open Questions

1. **Are there existing Supabase projects or should we create a new one?** → Clarify with DevOps/PM
2. **What is the corporate discount percentage?** → Likely 10–15% per requirements; to be confirmed
3. **Do we need historical pricing (audit trail)?** → May require PriceListItem versioning (out of scope for MVP)
4. **Multi-currency pricing (ARS vs USD) logic?** → Base prices in ARS; conversions happen in checkout service (not schema-level)
5. **What seed product images should we use?** → Real wine images or placeholder URLs? Placeholder for now; team to provide real ones
