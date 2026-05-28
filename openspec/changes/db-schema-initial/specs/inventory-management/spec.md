## ADDED Requirements

### Requirement: Stock Quantity Tracking
The system SHALL track the total quantity of each product in stock.

#### Scenario: Stock quantity is stored
- **WHEN** a product is created
- **THEN** a Stock record is created with quantity = 0 initially

#### Scenario: Stock quantity reflects reality
- **WHEN** stock is updated after purchase or restock
- **THEN** Stock.quantity is incremented or decremented accordingly

### Requirement: Reservation System for Pending Orders
The system SHALL support reserving stock for pending (unpaid) orders.

#### Scenario: Stock can be reserved without being sold
- **WHEN** a customer finalizes their cart (but payment is pending)
- **THEN** Stock.reserved is incremented; Stock.available = quantity - reserved decreases

#### Scenario: Available stock calculation is correct
- **WHEN** Stock is queried
- **THEN** available quantity = quantity - reserved (never negative)

#### Scenario: Reservations can be released
- **WHEN** a payment fails or order is cancelled
- **THEN** Stock.reserved is decremented, freeing up inventory

### Requirement: Stock Movement Audit Trail
The system SHALL record every change to inventory as an immutable audit log.

#### Scenario: Each stock change creates a StockMovement record
- **WHEN** inventory changes (sale, restock, return, adjustment, reservation)
- **THEN** a StockMovement record is created with type, quantity, reason, orderId

#### Scenario: Stock movements are immutable
- **WHEN** a StockMovement is created
- **THEN** it cannot be modified or deleted; only new movements can be added

#### Scenario: Stock movements can be queried by type
- **WHEN** `StockMovement.findMany({ where: { type: SALE } })` is called
- **THEN** all sales are returned in chronological order

#### Scenario: Stock movements link to orders
- **WHEN** a sale is recorded
- **THEN** StockMovement.orderId references the Order; queries can trace order → stock change

### Requirement: Movement Types Support Full Lifecycle
The system SHALL support all inventory operation types.

#### Scenario: PURCHASE movements record incoming stock
- **WHEN** a supplier shipment arrives
- **THEN** a PURCHASE movement is created with positive quantity and reason

#### Scenario: SALE movements record customer purchases
- **WHEN** an order is completed
- **THEN** a SALE movement is created with negative quantity linked to orderId

#### Scenario: RETURN movements record customer returns
- **WHEN** a customer returns a product
- **THEN** a RETURN movement is created with positive quantity and reason

#### Scenario: RESERVATION movements track holds
- **WHEN** a cart is finalized
- **THEN** RESERVATION movement records the hold; UNRESERVATION when order fails or is cancelled

### Requirement: Performance Indices on Stock Queries
The system SHALL have indices for efficient stock lookups.

#### Scenario: Querying stock by productId is fast
- **WHEN** `Stock.findUnique({ where: { productId } })` is called
- **THEN** the query uses the unique constraint on productId (index exists)

#### Scenario: Querying movements by product and date is fast
- **WHEN** `StockMovement.findMany({ where: { productId, createdAt: { gte: date } } })` is called
- **THEN** the query uses the index on (productId, createdAt)
