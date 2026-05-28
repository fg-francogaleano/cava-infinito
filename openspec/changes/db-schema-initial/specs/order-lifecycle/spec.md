## ADDED Requirements

### Requirement: Order Creation and Storage
The system SHALL create and persist Order records upon checkout completion.

#### Scenario: Order is created after payment authorization
- **WHEN** a customer completes checkout and payment is authorized
- **THEN** an Order record is created with customerId, total amounts, and timestamps

#### Scenario: Order has unique identifier
- **WHEN** an order is created
- **THEN** it is assigned a unique id for customer reference

#### Scenario: Order captures purchase total
- **WHEN** an order is created
- **THEN** totalARS and totalUSD are recorded (locked in at purchase time)

### Requirement: Order Items Storage
The system SHALL record line items for each product in an order.

#### Scenario: Each order line item links to a product
- **WHEN** an order is created
- **THEN** an OrderItem is created for each cart item with productId and quantity

#### Scenario: Order item captures price at purchase
- **WHEN** an order is finalized
- **THEN** OrderItem.priceAtPurchase records the price paid (not live product price)

#### Scenario: Order item calculates line subtotal
- **WHEN** an order is created
- **THEN** OrderItem.subtotal = quantity × priceAtPurchase is calculated

### Requirement: Payment Gateway Tracking
The system SHALL record which payment gateway was used.

#### Scenario: Order tracks payment gateway used
- **WHEN** an order is created via MercadoPago
- **THEN** Order.paymentGateway is set to MERCADOPAGO

#### Scenario: Order tracks payment status
- **WHEN** payment is authorized
- **THEN** Order.paymentStatus is set to COMPLETED; if failed, to FAILED

#### Scenario: Different gateways are supported
- **WHEN** an order is created via Stripe
- **THEN** Order.paymentGateway is set to STRIPE

### Requirement: Shipping and Billing Address Storage
The system SHALL persist delivery information.

#### Scenario: Shipping address is stored as JSON
- **WHEN** an order is placed
- **THEN** Order.shippingAddress contains street, city, postal code, etc.

#### Scenario: Billing address is stored separately
- **WHEN** an order is placed
- **THEN** Order.billingAddress is optionally different from shipping

### Requirement: Order Status Lifecycle
The system SHALL track order state progression.

#### Scenario: Order status reflects fulfillment state
- **WHEN** an order is created
- **THEN** Order.status is set to PENDING (awaiting fulfillment)

#### Scenario: Status can transition to SHIPPED
- **WHEN** fulfillment begins
- **THEN** Order.status is updated to SHIPPED

#### Scenario: Status can transition to DELIVERED
- **WHEN** delivery is confirmed
- **THEN** Order.status is updated to DELIVERED

### Requirement: Order Audit Trail
The system SHALL record order creation and modification timestamps.

#### Scenario: Order creation time is tracked
- **WHEN** an order is created
- **THEN** Order.createdAt is set to current timestamp

#### Scenario: Order updates are tracked
- **WHEN** order status or details change
- **THEN** Order.updatedAt is updated

### Requirement: Order Queries
The system SHALL support efficient order lookups.

#### Scenario: Customer can retrieve their orders
- **WHEN** `Order.findMany({ where: { customerId } })` is called
- **THEN** all customer orders are returned in chronological order

#### Scenario: Orders can be queried by status
- **WHEN** `Order.findMany({ where: { status: PENDING } })` is called
- **THEN** all orders awaiting fulfillment are returned

#### Scenario: Order and items can be loaded together
- **WHEN** an order is queried with `include: { items: true }`
- **THEN** all OrderItems are loaded in one operation

### Requirement: Order Discounts and Notes
The system SHALL support order-level metadata.

#### Scenario: Order can have optional notes
- **WHEN** an order is created
- **THEN** Order.notes can store special instructions (gift message, etc.)

#### Scenario: Order timestamps enable analytics
- **WHEN** orders are queried by date range
- **THEN** createdAt index enables efficient range queries
