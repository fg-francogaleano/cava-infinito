## ADDED Requirements

### Requirement: Prisma Schema Definition
The system SHALL define a complete Prisma schema at `prisma/schema.prisma` that models all domain entities (Winery, Product, Stock, Order, etc.) with proper relationships, enums, and indices.

#### Scenario: Schema compiles without errors
- **WHEN** the Prisma schema is written to `prisma/schema.prisma`
- **THEN** `prisma validate` returns no errors

#### Scenario: All required models exist
- **WHEN** the schema is checked
- **THEN** it contains models: Winery, Product, ProductImage, Stock, StockMovement, CustomerProfile, Cart, CartItem, Order, OrderItem, PriceList, PriceListItem

#### Scenario: Required enums are defined
- **WHEN** the schema is checked
- **THEN** it defines enums: ProductFormat, StockMovementType, CustomerType, OrderStatus, PaymentGateway

#### Scenario: Relationships are properly configured
- **WHEN** a Product references Winery
- **THEN** the foreign key is enforced at the database level

#### Scenario: Required indices exist for query performance
- **WHEN** the schema is checked
- **THEN** indices exist on: Product(active, featured), Product(varietal), Product(region), StockMovement(productId, createdAt), Order(customerId, createdAt)

### Requirement: Supabase Connection Configuration
The system SHALL configure PostgreSQL connection strings for both pooled (runtime) and direct (migration) access.

#### Scenario: DATABASE_URL is set for pooled connections
- **WHEN** environment variables are loaded
- **THEN** `DATABASE_URL` points to a PgBouncer pooled connection

#### Scenario: DIRECT_URL is set for migrations
- **WHEN** migrations are run
- **THEN** `DIRECT_URL` points to direct Supabase PostgreSQL connection (not pooled)

### Requirement: TypeScript Types Generated
The system SHALL generate Prisma Client types automatically for use in backend code.

#### Scenario: Types are generated after schema change
- **WHEN** `prisma generate` is run
- **THEN** TypeScript types are created at `node_modules/@prisma/client`

#### Scenario: Models can be imported and typed
- **WHEN** backend code imports Prisma models
- **THEN** TypeScript compiler enforces type safety on all queries
