## Why

The backend development and data persistence require a complete, production-ready PostgreSQL database with a well-structured schema. Without it, the team cannot begin API development, service layer implementation, or e-commerce workflows (cart, orders, inventory). This change establishes the data model foundation that all other features (authentication, products, orders, pricing) depend on.

## What Changes

- **Database Setup**: PostgreSQL 15 project created in Supabase with connection credentials (DATABASE_URL, DIRECT_URL for pooling)
- **Prisma Schema**: Complete `prisma/schema.prisma` with all models (Winery, Product, Stock, StockMovement, CustomerProfile, Cart, Order, PriceList, etc.)
- **Initial Migration**: First database migration generated and applied, creating all tables with proper indices and constraints
- **Seed Data**: 3–5 wineries, 15–20 sample products with images, stock levels, and two price lists (INDIVIDUAL and CORPORATE)
- **Environment Configuration**: `.env.local` and `.env.example` with Supabase credentials and connection strings
- **Database Utilities**: npm scripts (`db:push`, `db:seed`, `db:studio`) for local development and testing

## Capabilities

### New Capabilities

- `database-schema`: Define Prisma schema with all models, enums, relationships, and indices
- `database-migrations`: Generate and apply initial migration to PostgreSQL
- `database-seeding`: Populate database with realistic wine catalog, wineries, and pricing data
- `inventory-management`: Track product stock with reservation system and movement audit trail
- `customer-profiles`: Store customer data extending Supabase Auth with profile information and type (INDIVIDUAL/CORPORATE)
- `cart-persistence`: Temporary shopping cart storage with expiration
- `order-lifecycle`: Complete order records with items, payment tracking, and fulfillment status
- `pricing-lists`: Multi-tier pricing support (base prices, corporate discounts, per-product overrides)

### Modified Capabilities

None — this is an initial setup change with no existing capabilities to modify.

## Impact

- **Code**: New `prisma/` directory with schema and seed script
- **APIs**: All tRPC endpoints depend on this database schema for data access
- **Dependencies**: Adds @prisma/client to package.json; requires Supabase project account
- **Development**: Enables local database workflows (migrations, seeding, Prisma Studio inspection)
- **Infrastructure**: Requires Supabase PostgreSQL database and connection pooling configuration
- **Documentation**: Extends docs/data-model.md with ER diagrams and relationship explanations
