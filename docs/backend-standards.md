# Backend Standards — Vinoteca Premium Ecommerce

## tRPC

All data access from the frontend goes through tRPC procedures.
No direct DB or Redis calls from components or pages.

### Procedure structure

```typescript
// lib/trpc/trpc.ts
import { initTRPC, TRPCError } from '@trpc/server'
import { type Context } from './context'

const t = initTRPC.context<Context>().create()

export const router = t.router
export const publicProcedure = t.procedure
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.session?.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED' })
  }
  return next({ ctx: { ...ctx, session: ctx.session } })
})
export const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.session.user.role !== 'ADMIN') {
    throw new TRPCError({ code: 'FORBIDDEN' })
  }
  return next({ ctx })
})
```

### Input validation — always Zod

```typescript
// lib/validations/product.schema.ts
export const productFilterSchema = z.object({
  varietal: z.string().optional(),
  region: z.string().optional(),
  wineryId: z.string().cuid().optional(),
  minPrice: z.number().int().min(0).optional(),  // ARS cents
  maxPrice: z.number().int().min(0).optional(),
  featured: z.boolean().optional(),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(48).default(24),
})
```

### Error handling

```typescript
// Use TRPCError with semantic codes — never throw raw errors
throw new TRPCError({ code: 'NOT_FOUND', message: 'Product not found' })
throw new TRPCError({ code: 'BAD_REQUEST', message: 'Insufficient stock' })
throw new TRPCError({ code: 'PRECONDITION_FAILED', message: 'Cart is empty' })

// External errors (MercadoPago, Supabase): catch, log, translate
try {
  await mercadopagoAdapter.createPreference(params)
} catch (error) {
  logger.error('MercadoPago preference creation failed', { error, params })
  throw new TRPCError({
    code: 'INTERNAL_SERVER_ERROR',
    message: 'Payment service unavailable. Please try again.',
  })
}
```

Never expose internal error details, stack traces, or SDK error messages to the client.

---

## Services Layer

`lib/services/` contains all business logic. Rules:

- **No framework imports** — no Next.js, tRPC, or Prisma imports. Only typed functions from `lib/db/`
- **No direct Redis calls** — use helpers from `lib/cache/`
- One exported function per business operation
- All async, all typed inputs and outputs
- Domain errors thrown as plain `Error` subclasses — tRPC layer translates to `TRPCError`

### Pricing service (critical)

```typescript
// lib/services/pricing.service.ts

// This is the ONLY place in the codebase that resolves product prices.
// All other code calls this function — never calculates prices independently.

export async function resolvePrice(params: {
  productId: string
  customerId: string | null  // null = guest
  quantity: number
}): Promise<ResolvedPrice> {
  // 1. Load base price
  // 2. If customer is CORPORATE, load their PriceList
  // 3. Check PriceListItem for this product + quantity
  // 4. Apply flat discount if no item-level override
  // 5. Return final price + breakdown
}

export type ResolvedPrice = {
  unitPrice: number      // ARS cents — final price
  basePrice: number      // original price for display (strikethrough)
  discountPct: number    // 0 if no discount
  priceListName: string | null
}
```

### Stock service

```typescript
// lib/services/stock.service.ts

// Returns available quantity (quantity - reserved)
export async function getAvailableStock(productId: string): Promise<number>

// Reserves stock when order is created — fails if insufficient
export async function reserveStock(params: {
  productId: string
  quantity: number
  orderId: string
}): Promise<void>  // throws if not enough stock

// Releases reservation (order cancelled or payment failed)
export async function releaseReservation(orderId: string): Promise<void>

// Confirms consumption (order confirmed by payment webhook)
export async function confirmStockConsumption(orderId: string): Promise<void>
```

### Cart service

```typescript
// lib/services/cart.service.ts

// Merges guest cart into customer cart on login
export async function mergeGuestCart(params: {
  guestCartId: string
  customerId: string
}): Promise<Cart>

// Validates all cart items before checkout (stock, price changes)
export async function validateCartForCheckout(cartId: string): Promise<CartValidation>

export type CartValidation = {
  valid: boolean
  issues: Array<{
    productId: string
    type: 'OUT_OF_STOCK' | 'PRICE_CHANGED' | 'UNAVAILABLE'
    message: string
  }>
}
```

---

## Payment Adapters

Both payment gateways implement the same `PaymentAdapter` interface.
This allows the checkout service to select the gateway without knowing SDK details.

```typescript
// lib/services/payment.adapter.ts — shared interface
export interface PaymentAdapter {
  // Creates a payment session — returns the URL to redirect the user
  createPaymentSession(params: CreatePaymentParams): Promise<{
    sessionId: string       // preferenceId (MP) or paymentIntentId (Stripe)
    checkoutUrl: string     // redirect URL
  }>

  // Verifies webhook payload authenticity
  verifyWebhookSignature(params: {
    payload: string
    signature: string
    requestId?: string      // MP requires this, Stripe does not
  }): boolean

  // Fetches payment status from the gateway
  getPaymentStatus(sessionId: string): Promise<{
    status: 'approved' | 'rejected' | 'pending' | 'cancelled'
    paymentId: string
  }>
}

export type CreatePaymentParams = {
  orderId: string
  orderNumber: string
  items: Array<{
    title: string
    quantity: number
    unitPrice: number   // ARS or USD — adapter handles currency
  }>
  totalAmount: number
  currency: 'ARS' | 'USD'
  payerEmail: string
  successUrl: string
  failureUrl: string
  pendingUrl: string
}
```

### MercadoPago adapter (`lib/services/mercadopago.adapter.ts`)

- Only file that imports `mercadopago` SDK
- Used when `Order.paymentGateway === MERCADOPAGO` (customer.country === 'AR')
- Creates a Preference and returns its `init_point` as `checkoutUrl`
- Verifies webhook with `x-signature` header + `x-request-id`
- `MockMercadoPagoAdapter` used in all tests

### Stripe adapter (`lib/services/stripe.adapter.ts`)

- Only file that imports `stripe` SDK
- Used when `Order.paymentGateway === STRIPE` (customer.country !== 'AR')
- Creates a PaymentIntent + hosted Checkout Session, returns `session.url` as `checkoutUrl`
- Verifies webhook with `stripe.webhooks.constructEvent()` using `stripe-signature` header
- Prices sent to Stripe in USD cents (conversion at time of order from ARS, rate from env var or exchange API)
- `MockStripeAdapter` used in all tests

### Gateway selector (`lib/services/checkout.service.ts`)

```typescript
function selectPaymentGateway(customerCountry: string): PaymentGateway {
  return customerCountry === 'AR' ? 'MERCADOPAGO' : 'STRIPE'
}
```

Gateway selection happens once at order creation and is stored in `Order.paymentGateway`.
It never changes after the order is created.

### Webhook handlers

```typescript
// app/api/webhooks/mercadopago/route.ts
export async function POST(request: Request) {
  const signature = request.headers.get('x-signature')
  const requestId = request.headers.get('x-request-id')
  const body = await request.text()

  if (!mercadopagoAdapter.verifyWebhookSignature({ payload: body, signature: signature ?? '', requestId: requestId ?? '' })) {
    return new Response('Unauthorized', { status: 401 })
  }
  const event = mpWebhookSchema.parse(JSON.parse(body))
  await ordersService.handlePaymentWebhook({ gateway: 'MERCADOPAGO', event })
  return new Response('OK', { status: 200 })
}

// app/api/webhooks/stripe/route.ts
export async function POST(request: Request) {
  const signature = request.headers.get('stripe-signature')
  const body = await request.text()

  if (!stripeAdapter.verifyWebhookSignature({ payload: body, signature: signature ?? '' })) {
    return new Response('Unauthorized', { status: 401 })
  }
  const event = stripeWebhookSchema.parse(JSON.parse(body))
  await ordersService.handlePaymentWebhook({ gateway: 'STRIPE', event })
  return new Response('OK', { status: 200 })
}
```

Both webhooks call the same `ordersService.handlePaymentWebhook()` — the service
normalizes the gateway-specific event into a common `PaymentEvent` type and updates the order.

### Pricing service (simplified)

```typescript
// lib/services/pricing.service.ts

export async function resolvePrice(params: {
  productId: string
  customerId: string | null
  quantity: number
}): Promise<ResolvedPrice> {
  const product = await getProductBasePrice(params.productId)
  const customer = params.customerId ? await getCustomerProfile(params.customerId) : null

  const isCorporate = customer?.type === 'CORPORATE'
  const discountPct = isCorporate ? Number(customer.discountPct) : 0
  const unitPrice = Math.round(product.basePrice * (1 - discountPct / 100))

  return {
    unitPrice,
    basePrice: product.basePrice,
    discountPct,
    isCorporate,
  }
}

export type ResolvedPrice = {
  unitPrice: number       // ARS cents — final price to charge
  basePrice: number       // ARS cents — for strikethrough display
  discountPct: number     // 0 for individual customers
  isCorporate: boolean
}
```

---

## Redis Cache (Upstash)

All Redis operations go through helpers in `lib/cache/`. No raw Redis calls elsewhere.

```typescript
// lib/cache/products.cache.ts

const CACHE_TTL_PRODUCTS = 300          // 5 minutes
const CACHE_TTL_PRODUCT_DETAIL = 600    // 10 minutes

export async function getCachedProductList(key: string): Promise<ProductSummary[] | null>
export async function setCachedProductList(key: string, data: ProductSummary[]): Promise<void>
export async function invalidateProductCache(productId: string): Promise<void>

// lib/cache/cart.cache.ts
const CACHE_TTL_CART = 60 * 60 * 24 * 7  // 7 days

export async function getCart(cartId: string): Promise<CartData | null>
export async function setCart(cartId: string, data: CartData): Promise<void>
export async function deleteCart(cartId: string): Promise<void>
```

Cache invalidation strategy:
- Product list cache is invalidated when any product is updated (admin action)
- Product detail cache is invalidated on product update
- Cart cache is deleted on successful checkout (order confirmed)

---

## Supabase specifics

### Connection pooling
Use `DATABASE_URL` (pooled via PgBouncer) for Prisma queries.
Use `DIRECT_URL` (direct connection) for Prisma migrations.
Both are required in the Prisma `datasource` block.

### Row Level Security
Supabase RLS is enabled on all tables. Prisma uses the service role key
(server-only, never exposed to client). RLS policies are documented in
`supabase/migrations/` alongside Prisma migrations.

### Storage
Wine bottle and winery images stored in Supabase Storage bucket `product-images`.
Bucket is public. Image URLs are stored directly in the DB.
Always use `next/image` to serve with optimization — never raw `<img>` tags.

---

## Environment variables

```bash
# Database (Supabase)
DATABASE_URL="postgresql://postgres.[project]:[password]@aws-[region].pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.[project]:[password]@aws-[region].supabase.co:5432/postgres"

# Supabase
NEXT_PUBLIC_SUPABASE_URL="https://[project].supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="..."
SUPABASE_SERVICE_ROLE_KEY="..."   # server-only — never expose to client

# MercadoPago (AR customers)
MERCADOPAGO_ACCESS_TOKEN="..."
NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY="..."
MERCADOPAGO_WEBHOOK_SECRET="..."

# Stripe (international customers)
STRIPE_SECRET_KEY="sk_live_..."           # server-only
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_live_..."
STRIPE_WEBHOOK_SECRET="whsec_..."         # from Stripe dashboard webhook config

# Redis (Upstash)
UPSTASH_REDIS_REST_URL="..."
UPSTASH_REDIS_REST_TOKEN="..."

# Email (Resend)
RESEND_API_KEY="..."
RESEND_FROM_EMAIL="pedidos@vinoteca.com"

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

All required vars must have a placeholder in `.env.example`.
App must throw a descriptive error at startup if any required var is missing.
`STRIPE_SECRET_KEY` and `SUPABASE_SERVICE_ROLE_KEY` are never prefixed with `NEXT_PUBLIC_` — they must never reach the browser.
