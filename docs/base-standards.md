# Base Standards — Vinoteca Premium Ecommerce

## Project Overview

Premium ecommerce platform for the sale of national and imported wines.
The platform targets two customer segments: individual consumers and corporate clients.
The experience must convey elegance, trust, and ease of use, with fast performance
and a scalable architecture.

---

## Domain Language

Establish these terms consistently across all code, tests, and documentation:

| Term | Definition |
|---|---|
| `Product` | A wine SKU — specific wine, vintage, and format (bottle/box/magnum) |
| `Winery` | The producer/bodega behind one or more products |
| `Varietal` | The grape variety (Malbec, Cabernet, Torrontés, etc.) |
| `Region` | Wine-producing region (Mendoza, Salta, Luján de Cuyo, etc.) |
| `Cart` | Temporary collection of items before purchase |
| `Order` | A confirmed purchase with payment and fulfillment status |
| `OrderItem` | A single product line within an order |
| `CustomerType` | `INDIVIDUAL` or `CORPORATE` — drives pricing and checkout flow |
| `PriceList` | A named set of prices assigned to a customer or customer group |
| `Stock` | Available inventory quantity for a product |
| `StockMovement` | Any change to stock (sale, restock, adjustment, return) |

---

## Tech Stack

| Layer | Technology | Version | Reason |
|---|---|---|---|
| Framework | Next.js (App Router) | 14.x | SSG for product pages, RSC for performance, native API routes |
| Language | TypeScript | 5.x strict | End-to-end type safety |
| Styling | Tailwind CSS | 3.x | Utility-first, design tokens via CSS variables |
| UI Components | shadcn/ui | latest | Accessible primitives, owned code, customizable |
| Animations | Framer Motion | 11.x | Premium page transitions, micro-interactions |
| API | tRPC | 11.x | End-to-end type-safe procedures, no REST boilerplate |
| Database | PostgreSQL (Supabase) | 15 | Relational integrity, full-text search, Row Level Security |
| ORM | Prisma | 5.x | Type-safe queries, migrations, connection pooling via Supabase |
| Cache | Redis (Upstash) | — | Product catalog cache, cart sessions, rate limiting |
| Auth | Supabase Auth | — | JWT sessions, OAuth (Google), RLS integration |
| Payments (local) | MercadoPago | SDK v2 | AR customers — installments, webhook-driven confirmation |
| Payments (intl) | Stripe | SDK v5 | International customers — cards, webhooks |
| Media | Supabase Storage + next/image | — | Wine bottle photos, winery hero images |
| Email | Resend | — | Order confirmations, corporate invoices, marketing |
| Testing | Vitest + React Testing Library | latest | Unit and component tests |
| E2E | Playwright | latest | Full checkout flow validation |
| Deployment | Vercel | — | Edge network, preview deployments, analytics |

---

## Architecture

### Directory structure

```
src/
├── app/                          # Next.js App Router
│   ├── (store)/                  # Route group: public store
│   │   ├── page.tsx              # Home — featured products, hero
│   │   ├── vinos/                # Product catalog
│   │   │   ├── page.tsx          # Listing with filters
│   │   │   └── [slug]/           # Product detail page
│   │   ├── bodegas/              # Winery pages
│   │   ├── carrito/              # Cart page
│   │   └── checkout/            # Checkout flow
│   ├── (account)/               # Route group: authenticated user
│   │   ├── mi-cuenta/
│   │   ├── mis-pedidos/
│   │   └── corporativo/         # Corporate dashboard
│   ├── (admin)/                 # Route group: back-office
│   │   └── admin/
│   └── api/
│       └── webhooks/
│           ├── mercadopago/     # AR payment status updates
│           └── stripe/          # International payment status updates
├── components/
│   ├── ui/                      # shadcn/ui primitives
│   ├── product/                 # ProductCard, ProductGallery, VarietalBadge
│   ├── cart/                    # CartDrawer, CartItem, CartSummary
│   ├── checkout/                # CheckoutForm, PaymentStep, AddressStep, GatewaySelector
│   └── layout/                  # Header, Footer, Navigation
├── lib/
│   ├── trpc/                    # tRPC router, procedures, context
│   │   └── routers/
│   │       ├── products.ts
│   │       ├── cart.ts
│   │       ├── orders.ts
│   │       ├── checkout.ts
│   │       └── admin.ts
│   ├── services/                # Business logic — no framework deps
│   │   ├── products.service.ts
│   │   ├── cart.service.ts
│   │   ├── orders.service.ts
│   │   ├── stock.service.ts
│   │   ├── pricing.service.ts   # Flat discount for corporate, basePrice for individual
│   │   ├── mercadopago.adapter.ts  # AR customers
│   │   └── stripe.adapter.ts       # International customers
│   ├── db/                      # Prisma client + typed query functions
│   ├── cache/                   # Upstash Redis helpers
│   │   ├── products.cache.ts    # Product catalog (TTL: 5min)
│   │   └── cart.cache.ts        # Cart sessions (TTL: 7 days)
│   └── validations/             # Zod schemas shared across tRPC + forms
├── types/                       # Shared TypeScript interfaces
└── hooks/                       # Client-side custom hooks
```

### Key architectural decisions

**Server Components by default.** Use `'use client'` only for:
- Cart drawer (real-time state)
- Checkout wizard steps
- Product filters (instant UI feedback)
- Framer Motion wrappers (requires browser APIs)
- Any component using `useState`, `useEffect`, or browser APIs

**Services layer is framework-agnostic.** `lib/services/` contains pure TypeScript
business logic with no Next.js, tRPC, or Prisma imports — only typed function calls
to `lib/db/` query functions. This makes services independently testable.

**Redis is the performance layer.** Product catalog pages are cached in Upstash.
Cart state lives in Redis (keyed by session ID) so it survives page refreshes
without hitting PostgreSQL on every interaction.

**Pricing is centralized.** `lib/services/pricing.service.ts` is the single place
that resolves the final price for any product + customer type combination.
No component or other service should calculate prices independently.

**Payment gateways are adapter-based.** There are two adapters:
- `lib/services/mercadopago.adapter.ts` — for AR customers (local cards, installments)
- `lib/services/stripe.adapter.ts` — for international customers (foreign cards)

Both implement the same `PaymentAdapter` interface. Tests use mock adapters.
Webhook handlers verify signatures before updating any order.
Gateway selection is based on `Order.paymentGateway` — set at checkout based on customer country.

**Corporate pricing is a flat discount.** Corporate customers (`CustomerType.CORPORATE`)
have a fixed `discountPct` on their profile. No price lists, no per-product overrides.
`pricing.service.ts` applies `basePrice × (1 - discountPct / 100)` for corporate customers.

---

## Code Conventions

### General
- All code, comments, commit messages, and documentation in **English**
- TypeScript strict mode: no `any`, no `!` non-null assertions, no `@ts-ignore`
- Named exports only — no default exports except Next.js page/layout files
- Functional components only — no class components
- No barrel files (`index.ts`) — import from the actual file path

### Naming
- Components: `PascalCase` — `ProductCard.tsx`, `CartDrawer.tsx`
- Hooks: `camelCase` prefixed `use` — `useCart.ts`, `usePriceList.ts`
- Services: `camelCase` suffixed `.service.ts`
- Adapters: suffixed `.adapter.ts`
- DB query files: suffixed `.queries.ts`
- Cache helpers: suffixed `.cache.ts`
- Zod schemas: suffixed `.schema.ts`
- Constants: `SCREAMING_SNAKE_CASE` — `MAX_CART_ITEMS`, `CACHE_TTL_PRODUCTS`

### Commits (Conventional Commits)
```
feat(products): add varietal filter to catalog page
fix(cart): prevent adding out-of-stock items
feat(checkout): integrate MercadoPago payment preference creation
test(pricing): add unit tests for corporate price list resolution
feat(admin): add stock movement dashboard
refactor(cache): extract product cache helpers to dedicated module
```

---

## Quality Gates

All must pass before merging any PR:

- `tsc --noEmit` — zero TypeScript errors
- Unit test coverage ≥ 90% on `lib/services/` and `lib/trpc/`
- No hardcoded prices anywhere — all prices through `pricing.service.ts`
- No direct MercadoPago or Stripe SDK calls outside their respective adapters
- No direct Redis calls outside `lib/cache/`
- Lighthouse: Performance ≥ 90, Accessibility ≥ 95, SEO ≥ 95
- All checkout flow scenarios covered by Playwright E2E tests
- `next build` completes without warnings
- No `console.log` in production code
