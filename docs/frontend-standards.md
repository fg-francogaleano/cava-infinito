# Frontend Standards — Vinoteca Premium Ecommerce

## Design language

The platform targets a premium wine audience. The visual language must convey
elegance and trust. Key principles:

- **Negative space over density** — let products breathe. Avoid cluttered layouts.
- **Warm neutral palette** — off-whites, deep burgundy accents, gold details.
- **Subtle motion** — Framer Motion animations should feel refined, never flashy.
- **Typography hierarchy** — serif for display headings (wine names), sans for UI.

CSS custom properties for the design system (defined in `app/globals.css`):

```css
:root {
  --color-burgundy:    #722F37;   /* primary brand — CTAs, accents */
  --color-gold:        #C9A96E;   /* premium detail — badges, borders */
  --color-cream:       #FAF8F5;   /* page background */
  --color-charcoal:    #1C1C1C;   /* primary text */
  --color-stone:       #6B6B6B;   /* secondary text */
  --color-border:      #E8E2D9;   /* subtle borders */

  --font-display:      'Playfair Display', Georgia, serif;  /* wine names, hero */
  --font-body:         var(--font-geist-sans), system-ui, sans-serif;
  --font-mono:         var(--font-geist-mono), monospace;
}
```

---

## Component principles

- **Server Components by default.** `'use client'` only when required (see table below).
- Props interfaces defined as `type Props = { ... }` at the top of each file.
- No prop drilling beyond 2 levels — use composition or React Context.
- Every image uses `next/image` with explicit `alt` text and responsive `sizes`.
- shadcn/ui components are the base — extend via `className` with Tailwind, never override with custom CSS files.

### When to use Client Components

| Feature | Client? | Reason |
|---|---|---|
| Product listing, detail page | ❌ Server | Static data, SSG |
| Product image gallery with zoom | ✅ Client | Interaction |
| Product filter sidebar | ✅ Client | Instant UI feedback without navigation |
| Cart drawer | ✅ Client | Real-time state |
| Checkout wizard | ✅ Client | Multi-step form with local state |
| Framer Motion animations | ✅ Client | Requires browser APIs |
| Address form | ✅ Client | Form validation |
| Stock availability badge | ❌ Server | Fetched at render time |
| Corporate price display | ❌ Server | Resolved server-side |

---

## Framer Motion conventions

Animations must feel premium — smooth, intentional, never decorative.

```typescript
// lib/animations.ts — shared animation variants (import from here, not inline)

export const fadeInUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
}

export const staggerChildren = {
  animate: { transition: { staggerChildren: 0.08 } },
}

export const pageTransition = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.3 },
}

export const cardHover = {
  whileHover: { y: -4, transition: { duration: 0.2 } },
}
```

Rules:
- All animation variants defined in `lib/animations.ts` — no inline variant objects in components.
- Respect `prefers-reduced-motion` — wrap all motion components:

```typescript
import { useReducedMotion } from 'framer-motion'

export function AnimatedCard({ children }: Props) {
  const shouldReduce = useReducedMotion()
  return (
    <motion.div
      variants={shouldReduce ? {} : fadeInUp}
      initial="initial"
      animate="animate"
    >
      {children}
    </motion.div>
  )
}
```

- Page-level transitions use `pageTransition` in the root layout.
- Product card hover uses `cardHover` — no other hover animations on cards.
- Cart drawer slides in from the right with `x: '100%' → x: 0`.

---

## Product catalog

### ProductCard

```typescript
// components/product/ProductCard.tsx (Server Component)
type Props = {
  product: ProductSummary
  resolvedPrice: ResolvedPrice    // pre-resolved server-side
  priority?: boolean              // for above-the-fold images
}
```

Cards must show:
- Product image (Supabase Storage URL via next/image)
- Winery name (muted, small)
- Product name (display font)
- Varietal + vintage badge
- Resolved price (with strikethrough if on sale or corporate price differs)
- "Agregar al carrito" button (triggers Client Component island)
- Stock badge: "Últimas X unidades" when available ≤ 6, "Sin stock" when 0

### Filters

Product filters (varietal, region, winery, price range) are URL search params.
The filter sidebar is a Client Component that updates the URL — navigation re-renders
the Server Component product grid.

```typescript
// Filter state is always in the URL — never in React state only
// URL: /vinos?varietal=Malbec&region=Mendoza&minPrice=500&maxPrice=2000
```

---

## Cart

Cart state is managed via a React Context (`CartContext`) backed by tRPC mutations.
The cart ID is stored in a cookie. On mount, the cart is hydrated from Redis via tRPC.

```typescript
// hooks/useCart.ts
export function useCart() {
  // Returns: items, totalItems, totalAmount, addItem, removeItem, updateQuantity, clear
}
```

Rules:
- Cart drawer is always accessible via a floating button in the header.
- Adding to cart shows an optimistic update (item appears immediately) with rollback on error.
- Cart validates stock before checkout — shows inline error if an item became unavailable.
- Guest carts persist for 7 days via cookie. Merged on login.

---

## Checkout flow

Multi-step wizard, entirely Client Components. Steps:

1. **Address** — select saved address or add new one
2. **Shipping** — select shipping method (standard / express / pickup)
3. **Review** — order summary with final prices
4. **Payment** — redirect to MercadoPago checkout URL
5. **Confirmation** — polling order status, show result

State: `useReducer` with typed `CheckoutState`. No external state library.

```typescript
type CheckoutState = {
  step: 1 | 2 | 3 | 4 | 5
  selectedAddressId: string | null
  newAddress: AddressInput | null
  shippingMethod: 'standard' | 'express' | 'pickup' | null
  orderId: string | null
  paymentUrl: string | null
  error: string | null
}
```

Corporate checkout adds a step before Address: **Invoice details** (company name, CUIT, invoice type).

---

## SEO

Every public page must export `generateMetadata`:

```typescript
// app/(store)/vinos/[slug]/page.tsx
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct(params.slug)
  return {
    title: `${product.name} ${product.vintage ?? ''} | Vinoteca Premium`,
    description: product.tastingNotes ?? product.description,
    openGraph: {
      images: [{ url: getCoverImageUrl(product) }],
      type: 'product',
    },
  }
}
```

Product and winery pages use `generateStaticParams` for SSG.
Revalidation via `revalidatePath` when admin updates a product.

---

## Accessibility

- All interactive elements keyboard-navigable.
- Focus managed in checkout wizard (move to next step heading on advance).
- Cart drawer traps focus when open — releases on close.
- Product images: meaningful `alt` text always required (never empty for product images).
- Stock badges use `aria-live="polite"` for dynamic updates.
- Color contrast ratio ≥ 4.5:1 for all text against backgrounds.
- Burgundy (#722F37) on cream (#FAF8F5) passes AAA — verify all color combinations.

---

## Performance

- Product catalog pages: SSG with `generateStaticParams`.
- Images: `next/image` with Supabase Storage URLs, `sizes` attribute always set.
- Fonts: self-hosted via `next/font` — no Google Fonts runtime requests.
- Third-party scripts (MercadoPago frontend SDK): loaded via `next/script` with `strategy="lazyOnload"`.
- Framer Motion: import only used components — `import { motion } from 'framer-motion'` (tree-shaken by default).
- Redis-cached product data means product listing pages rarely hit the DB.
