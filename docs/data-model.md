# Data Model — Vinoteca Premium Ecommerce

## Entity-Relationship Overview

```
┌──────────────────────────────────────────────────────────────────┐
│                        CATALOG DOMAIN                            │
├──────────────────────────────────────────────────────────────────┤
│  
│  Winery (1) ──── (N) Product
│                    │
│                    ├──── (N) ProductImage
│                    ├──── (1) Stock
│                    ├──── (N) StockMovement
│                    ├──── (N) OrderItem
│                    ├──── (N) CartItem
│                    └──── (N) PriceListItem
│
└──────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│                     INVENTORY DOMAIN                             │
├──────────────────────────────────────────────────────────────────┤
│
│  Stock (1:1) ──── Product
│  StockMovement (N:1) ──── Product
│
│  Movement Types: PURCHASE, SALE, RETURN, ADJUSTMENT,
│                 RESERVATION, UNRESERVATION
│
└──────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│                    CUSTOMER DOMAIN                               │
├──────────────────────────────────────────────────────────────────┤
│
│  CustomerProfile (Supabase Auth User)
│     │
│     ├──── (N) Cart
│     │        │
│     │        └──── (N) CartItem ──── (N:1) Product
│     │
│     └──── (N) Order
│              │
│              └──── (N) OrderItem ──── (N:1) Product
│
│  Customer Types: INDIVIDUAL, CORPORATE (affects pricing)
│
└──────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│                     PRICING DOMAIN                               │
├──────────────────────────────────────────────────────────────────┤
│
│  PriceList (INDIVIDUAL, CORPORATE, CUSTOM)
│     │
│     └──── (N) PriceListItem ──── (N:1) Product
│
│  PriceListItem supports:
│  - Per-product price overrides
│  - Quantity-based pricing (minQuantity, maxQuantity)
│  - Bulk discounts for corporate customers
│
└──────────────────────────────────────────────────────────────────┘
```

## Data Flow: From Catalog to Order

1. **Browse**: Customer browses **Product** + **ProductImage** (+ **Winery** info)
2. **Add to Cart**: Customer creates **Cart** and adds **CartItem** references
3. **Checkout**: System resolves pricing using **PriceList** rules for customer type
4. **Place Order**: System creates **Order** + **OrderItem** records
5. **Payment**: System records **paymentStatus** and **paymentGateway**
6. **Fulfillment**: System updates **Order.status** as items ship/deliver
7. **Inventory**: System creates **StockMovement** records for audit trail

---

## Prisma Schema

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")  // Supabase requires both for connection pooling
}

// ─────────────────────────────────────────────────
// CATALOG DOMAIN
// ─────────────────────────────────────────────────

model Winery {
  id          String    @id @default(cuid())
  slug        String    @unique
  name        String
  description String?
  region      String    // e.g. "Mendoza", "Salta", "Patagonia"
  country     String    @default("AR")
  logoUrl     String?
  heroUrl     String?   // hero image for winery page
  active      Boolean   @default(true)
  products    Product[]
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
}

model Product {
  id            String          @id @default(cuid())
  slug          String          @unique
  sku           String          @unique
  name          String
  description   String?
  tastingNotes  String?         // sommelier notes
  pairingNotes  String?         // food pairing suggestions

  // Classification
  varietal      String          // e.g. "Malbec", "Cabernet Sauvignon"
  region        String
  vintage       Int?            // year — null for non-vintage
  alcoholPct    Decimal?        @db.Decimal(4, 2)
  volumeMl      Int             @default(750)
  format        ProductFormat   @default(BOTTLE)

  // Pricing — base price in ARS cents (never store floats)
  basePrice     Int
  comparePrice  Int?            // original price if on sale (ARS cents)

  // Relations
  wineryId      String
  winery        Winery          @relation(fields: [wineryId], references: [id])
  images        ProductImage[]
  stock         Stock?
  stockMovements StockMovement[]
  orderItems    OrderItem[]
  cartItems     CartItem[]

  active        Boolean         @default(true)
  featured      Boolean         @default(false)
  createdAt     DateTime        @default(now())
  updatedAt     DateTime        @updatedAt

  @@index([active, featured])
  @@index([varietal])
  @@index([region])
  @@index([wineryId])
}

enum ProductFormat {
  BOTTLE      // 750ml standard
  MAGNUM      // 1500ml
  JEROBOAM    // 3L
  BOX_6       // 6-bottle case
  BOX_12      // 12-bottle case
  GIFT_SET    // curated gift box
}

model ProductImage {
  id          String   @id @default(cuid())
  productId   String
  product     Product  @relation(fields: [productId], references: [id])
  url         String   // Supabase Storage URL
  altText     String?
  order       Int      @default(0)
  isCover     Boolean  @default(false)

  @@index([productId, order])
}

// ─────────────────────────────────────────────────
// INVENTORY DOMAIN
// ─────────────────────────────────────────────────

model Stock {
  id          String    @id @default(cuid())
  productId   String    @unique
  product     Product   @relation(fields: [productId], references: [id])
  quantity    Int       @default(0)
  reserved    Int       @default(0)  // held by pending orders
  updatedAt   DateTime  @updatedAt

  // available = quantity - reserved (computed, never stored)
}

model StockMovement {
  id          String              @id @default(cuid())
  productId   String
  product     Product             @relation(fields: [productId], references: [id])
  type        StockMovementType
  quantity    Int                 // positive = in, negative = out
  reason      String?
  orderId     String?             // linked order if movement is from a sale
  createdAt   DateTime            @default(now())

  @@index([productId, createdAt])
}

enum StockMovementType {
  PURCHASE      // stock received from supplier
  SALE          // sold to customer
  RETURN        // customer return
  ADJUSTMENT    // manual correction
  RESERVATION   // held for pending order
  UNRESERVATION // released from hold
}

// ─────────────────────────────────────────────────
// CUSTOMER DOMAIN
// ─────────────────────────────────────────────────

// Extends Supabase Auth user — linked by Supabase user UUID
model CustomerProfile {
  id              String          @id // = Supabase Auth user UUID
  email           String          @unique
  firstName       String?
  lastName        String?
  phone           String?
  country         String          @default("AR")  // ISO 3166-1 alpha-2 — drives payment gateway
  type            CustomerType    @default(INDIVIDUAL)

  // Corporate field — flat discount applied to all products at checkout
  // INDIVIDUAL customers: discountPct is always 0
  // CORPORATE customers: discountPct is a fixed percentage (e.g. 15 = 15% off basePrice)
  discountPct     Decimal         @default(0) @db.Decimal(5, 2)
  companyName     String?         // populated only when type = CORPORATE

  addresses       Address[]
  orders          Order[]
  createdAt       DateTime        @default(now())
  updatedAt       DateTime        @updatedAt
}

enum CustomerType {
  INDIVIDUAL
  CORPORATE
}

model Address {
  id              String          @id @default(cuid())
  customerId      String
  customer        CustomerProfile @relation(fields: [customerId], references: [id])
  label           String?         // e.g. "Casa", "Oficina"
  street          String
  streetNumber    String
  apartment       String?
  city            String
  province        String
  postalCode      String
  country         String          @default("AR")
  isDefault       Boolean         @default(false)

  @@index([customerId])
}

// ─────────────────────────────────────────────────
// CART DOMAIN
// Persisted in PostgreSQL as backup; primary state lives in Redis
// ─────────────────────────────────────────────────

model Cart {
  id          String      @id @default(cuid())  // = Redis cart key
  customerId  String?     // null for guest carts
  items       CartItem[]
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt
  expiresAt   DateTime    // 7 days from last update
}

model CartItem {
  id          String    @id @default(cuid())
  cartId      String
  cart        Cart      @relation(fields: [cartId], references: [id], onDelete: Cascade)
  productId   String
  product     Product   @relation(fields: [productId], references: [id])
  quantity    Int
  unitPrice   Int       // ARS cents — price at time of adding to cart
  updatedAt   DateTime  @updatedAt

  @@unique([cartId, productId])
}

// ─────────────────────────────────────────────────
// ORDERS DOMAIN
// ─────────────────────────────────────────────────

model Order {
  id                String        @id @default(cuid())
  orderNumber       String        @unique  // human-readable: VIN-2024-00123
  customerId        String
  customer          CustomerProfile @relation(fields: [customerId], references: [id])

  status            OrderStatus   @default(PENDING)
  customerType      CustomerType  // snapshot at time of order
  requiresInvoice   Boolean       @default(false)  // corporate may request factura

  // Pricing snapshot (in ARS cents)
  subtotal          Int
  discountAmount    Int           @default(0)
  shippingAmount    Int           @default(0)
  total             Int

  // Shipping
  shippingAddress   Json          // Address snapshot — not a FK (address may change)
  shippingMethod    String?       // "standard", "express", "pickup"
  trackingCode      String?

  // Payment
  paymentGateway    PaymentGateway  @default(MERCADOPAGO)  // set at checkout based on customer.country
  paymentMethod     String?         // "credit_card", "debit_card", "bank_transfer"
  paymentStatus     PaymentStatus   @default(PENDING)
  mpPreferenceId    String?         // MercadoPago preference ID (AR customers)
  mpPaymentId       String?         // MercadoPago payment ID (after confirmation)
  stripePaymentIntentId String?     // Stripe PaymentIntent ID (international)
  paidAt            DateTime?

  // Corporate invoice
  invoiceNumber     String?
  invoiceUrl        String?       // Supabase Storage URL to PDF

  items             OrderItem[]

  // Webhook tracking
  lastWebhookEvent  String?
  lastWebhookAt     DateTime?

  notes             String?       // internal operator notes
  createdAt         DateTime      @default(now())
  updatedAt         DateTime      @updatedAt

  @@index([customerId, createdAt])
  @@index([status, paymentStatus])
  @@index([orderNumber])
}

model OrderItem {
  id            String    @id @default(cuid())
  orderId       String
  order         Order     @relation(fields: [orderId], references: [id])
  productId     String
  product       Product   @relation(fields: [productId], references: [id])

  // Snapshot at time of purchase
  productName   String
  sku           String
  quantity      Int
  unitPrice     Int       // ARS cents — final price paid
  subtotal      Int       // unitPrice × quantity

  @@index([orderId])
}

enum PaymentGateway {
  MERCADOPAGO   // customers with country = AR
  STRIPE        // customers with country != AR
}

enum OrderStatus {
  PENDING           // created, awaiting payment
  PAYMENT_PENDING   // MercadoPago preference created, user redirected
  CONFIRMED         // payment confirmed by webhook
  PROCESSING        // being prepared / packed
  SHIPPED           // dispatched, has tracking code
  DELIVERED         // confirmed delivered
  CANCELLED         // cancelled before shipping
  REFUNDED          // full refund processed
}

enum PaymentStatus {
  PENDING
  APPROVED
  REJECTED
  CANCELLED
  REFUNDED
  IN_PROCESS      // MercadoPago: payment under review
}
```

---

## Key design decisions

**Prices always in ARS cents (integer).** Never store floats for money.
`basePrice = 15000` means ARS $150.00. Display layer divides by 100 and formats.
This prevents floating-point rounding bugs in totals and discounts.

**Pricing resolution (implemented in `pricing.service.ts`):**
1. Start with `product.basePrice`
2. If `customer.type === CORPORATE` → apply `customer.discountPct`:
   `finalPrice = Math.round(basePrice * (1 - discountPct / 100))`
3. If `customer.type === INDIVIDUAL` → `finalPrice = basePrice`
4. Guest users → `finalPrice = basePrice`

No price lists, no per-product overrides, no minimum quantities.
The `discountPct` on `CustomerProfile` is set by an admin and applies uniformly to all products.

**Payment gateway selection:**
- `customer.country === 'AR'` → MercadoPago (set `Order.paymentGateway = MERCADOPAGO`)
- `customer.country !== 'AR'` → Stripe (set `Order.paymentGateway = STRIPE`)
- Selection happens in `checkout.service.ts` at order creation — never in the frontend.

**Cart lives primarily in Redis, backed by PostgreSQL.**
Redis key: `cart:{cartId}` — TTL 7 days.
PostgreSQL `Cart` table is the durable backup and is synced on checkout.
Guest carts are identified by a cookie-stored cart ID.
On login, guest cart is merged with any existing customer cart.

**Shipping address is a JSON snapshot in Order.**
We do not FK to `Address` because customers may delete or edit addresses after ordering.
The order must always reflect what was shipped where.

**Stock `available` is always computed, never stored.**
`available = Stock.quantity - Stock.reserved`
`reserved` increases when an order is created, decreases when order is confirmed or cancelled.
This prevents overselling without requiring a transaction lock in most cases.

**Order numbers are human-readable.**
Format: `VIN-YYYY-NNNNN` (e.g. `VIN-2024-00042`).
Generated in `orders.service.ts` using a Postgres sequence function.
Never use the internal `id` (cuid) in customer-facing contexts.
