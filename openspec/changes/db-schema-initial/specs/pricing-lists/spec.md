## ADDED Requirements

### Requirement: Price List Definition
The system SHALL define price lists that group pricing rules by customer segment.

#### Scenario: Price list has type (INDIVIDUAL, CORPORATE, or CUSTOM)
- **WHEN** a price list is created
- **THEN** it is assigned a type that defines its scope

#### Scenario: Price list has flat discount percentage
- **WHEN** a price list is created
- **THEN** it includes discount (e.g., 0% for INDIVIDUAL, 15% for CORPORATE)

#### Scenario: Price list can be activated or deactivated
- **WHEN** a price list is created
- **THEN** active boolean indicates if it's currently in use

#### Scenario: Price list tracks creation and updates
- **WHEN** a price list is created
- **THEN** createdAt and updatedAt are recorded

### Requirement: Price List Items for Per-Product Overrides
The system SHALL support product-specific price overrides within price lists.

#### Scenario: Price list item links list and product
- **WHEN** a special price is defined for a product in a list
- **THEN** a PriceListItem is created with priceListId and productId

#### Scenario: Price list item can override base price
- **WHEN** a PriceListItem has priceOverride set
- **THEN** that price is used instead of Product.basePrice during checkout

#### Scenario: Price list item can define quantity-based pricing
- **WHEN** a PriceListItem has minQuantity and maxQuantity
- **THEN** priceOverride applies only to orders within that quantity range

### Requirement: INDIVIDUAL Price List
The system SHALL create a default price list for individual customers.

#### Scenario: INDIVIDUAL list uses base product prices
- **WHEN** an INDIVIDUAL customer checks out
- **THEN** Product.basePrice is used (no discount applied)

#### Scenario: INDIVIDUAL list has 0% discount
- **WHEN** the INDIVIDUAL price list is created
- **THEN** discount = 0

### Requirement: CORPORATE Price List
The system SHALL create a corporate price list with flat discount.

#### Scenario: CORPORATE list applies uniform discount
- **WHEN** a CORPORATE customer checks out
- **THEN** all products receive the configured discount (e.g., 15%)

#### Scenario: CORPORATE discount is applied at checkout
- **WHEN** cart total is calculated for CORPORATE customer
- **THEN** finalPrice = basePrice × (1 - discount%)

#### Scenario: CORPORATE list is activated by default
- **WHEN** the database is seeded
- **THEN** a CORPORATE price list with 15% discount is created and active

### Requirement: Custom Price Lists
The system SHALL support creating custom lists for specific customers.

#### Scenario: Custom list can override both discount and per-product prices
- **WHEN** a CUSTOM price list is created for a special customer
- **THEN** it can combine flat discount with per-product overrides

### Requirement: Price List Queries
The system SHALL support efficient price lookups during checkout.

#### Scenario: Price list can be found by type
- **WHEN** `PriceList.findFirst({ where: { type: CORPORATE, active: true } })` is called
- **THEN** the active corporate list is returned

#### Scenario: Price list items can be queried by product
- **WHEN** `PriceListItem.findUnique({ where: { priceListId_productId } })` is called
- **THEN** the item is retrieved efficiently

#### Scenario: Price calculations are deterministic
- **WHEN** pricing is resolved for a customer
- **THEN** the same inputs always produce the same output (no randomness)

### Requirement: Pricing Service Integration
The system SHALL centralize all price calculation logic in a pricing service.

#### Scenario: No independent price calculations in tRPC or components
- **WHEN** a price is needed anywhere in the application
- **THEN** it must be resolved via the pricing service, never calculated elsewhere

#### Scenario: Pricing service returns breakdown
- **WHEN** pricing.resolvePrice() is called
- **THEN** it returns finalPrice, discount, basePrice for transparency

#### Scenario: Pricing service is the single source of truth
- **WHEN** price lists or discounts change
- **THEN** all price queries automatically reflect the new values (no cached stale prices)
