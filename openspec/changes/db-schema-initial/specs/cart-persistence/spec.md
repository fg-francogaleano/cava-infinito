## ADDED Requirements

### Requirement: Cart Storage and Lifecycle
The system SHALL persist shopping carts with expiration support.

#### Scenario: Cart is created for customer or session
- **WHEN** a customer adds the first item to their cart
- **THEN** a Cart record is created with customerId or sessionToken

#### Scenario: Cart has unique identifier
- **WHEN** a cart is created
- **THEN** it is assigned a unique id and tracked in the database

#### Scenario: Cart expiration is tracked
- **WHEN** a cart is created
- **THEN** it includes expiresAt; old carts can be cleaned up automatically

### Requirement: Cart Items Storage
The system SHALL store individual items within a cart with quantity.

#### Scenario: Cart item links product and quantity
- **WHEN** a customer adds an item to cart
- **THEN** a CartItem is created with productId and quantity

#### Scenario: Multiple items can exist in one cart
- **WHEN** a customer adds different products
- **THEN** multiple CartItem records can be associated with one Cart

#### Scenario: Cart item quantity can be updated
- **WHEN** a customer modifies cart item quantity
- **THEN** the CartItem.quantity is updated (not a new record)

#### Scenario: Cart items track addition time
- **WHEN** an item is added to cart
- **THEN** CartItem.addedAt is recorded

### Requirement: Cart Persistence for Guests and Auth Users
The system SHALL support both authenticated and guest carts.

#### Scenario: Authenticated customers have carts linked to userId
- **WHEN** a logged-in customer uses the store
- **THEN** their cart is linked to customerId (Supabase user UUID)

#### Scenario: Guest customers use session tokens
- **WHEN** an unauthenticated user adds items
- **THEN** a sessionToken (UUID) is used instead of customerId

#### Scenario: Guest cart persists across sessions
- **WHEN** a guest with sessionToken returns
- **THEN** their previous cart is retrieved and loaded

### Requirement: Cart Queries and Retrieval
The system SHALL support efficient cart lookups.

#### Scenario: Active cart can be found by customerId
- **WHEN** `Cart.findFirst({ where: { customerId, expiresAt: { gt: now() } } })` is called
- **THEN** the active cart is returned

#### Scenario: Cart with items can be retrieved in one query
- **WHEN** a cart is queried with `include: { items: true }`
- **THEN** all CartItem records are loaded together

#### Scenario: Expired carts are not returned
- **WHEN** an expired cart is queried
- **THEN** it is excluded from results (expiresAt < now())

### Requirement: Cart Modification Operations
The system SHALL support adding, updating, and removing items.

#### Scenario: Item quantity can be incremented
- **WHEN** the same product is added again
- **THEN** CartItem.quantity is incremented (not duplicated)

#### Scenario: Item can be removed from cart
- **WHEN** a CartItem is deleted
- **THEN** the item is removed; cart remains if other items exist

#### Scenario: Entire cart can be cleared
- **WHEN** a customer empties their cart
- **THEN** all CartItems are deleted; Cart remains for potential re-use
