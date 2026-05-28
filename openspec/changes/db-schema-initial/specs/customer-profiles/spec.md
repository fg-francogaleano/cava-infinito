## ADDED Requirements

### Requirement: Customer Profile Storage
The system SHALL extend Supabase Auth users with a customer profile record.

#### Scenario: Profile links to Supabase Auth user
- **WHEN** a user authenticates via Supabase Auth
- **THEN** a CustomerProfile is created with id = Supabase user UUID

#### Scenario: Profile contains required customer information
- **WHEN** a profile is created
- **THEN** it includes email, firstName, lastName, phone, country, type (INDIVIDUAL or CORPORATE)

#### Scenario: Customer type determines pricing tier
- **WHEN** a customer is marked as CORPORATE
- **THEN** their orders receive corporate pricing discounts during checkout

#### Scenario: Country field drives payment gateway selection
- **WHEN** a customer's country is Argentina
- **THEN** MercadoPago is offered as payment option

#### Scenario: Profile timestamps track creation
- **WHEN** a profile is created
- **THEN** createdAt and updatedAt are recorded and maintained

### Requirement: Corporate Discount Support
The system SHALL store and apply corporate discounts for business customers.

#### Scenario: Corporate profile can have flat discount
- **WHEN** a CORPORATE customer is created
- **THEN** their profile includes corporateDiscount (e.g., 15%) applied at checkout

#### Scenario: Discount is applied to all products
- **WHEN** a CORPORATE customer orders
- **THEN** the discount applies to all items in their order (not per-product)

### Requirement: Row Level Security for Customer Data
The system SHALL restrict access to customer profiles by user ID.

#### Scenario: User can only read their own profile
- **WHEN** Row Level Security (RLS) is enabled on CustomerProfile
- **THEN** a user can only select/update rows where id = their Auth UUID

#### Scenario: Admin can access all profiles
- **WHEN** an admin user queries with elevated privileges
- **THEN** they can read all customer profiles (implementation-defined)

### Requirement: Profile Queries by Email
The system SHALL support efficient lookups by email address.

#### Scenario: Email is unique per customer
- **WHEN** two profiles are created
- **THEN** they cannot have the same email address

#### Scenario: Email can be queried efficiently
- **WHEN** `CustomerProfile.findUnique({ where: { email } })` is called
- **THEN** the query is fast (unique index exists)

### Requirement: Customer Type Queries
The system SHALL support filtering customers by type.

#### Scenario: Customers can be filtered by type
- **WHEN** `CustomerProfile.findMany({ where: { type: CORPORATE } })` is called
- **THEN** all corporate customers are returned
