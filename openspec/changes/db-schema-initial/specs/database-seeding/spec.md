## ADDED Requirements

### Requirement: Seed Script Execution
The system SHALL provide a seed script that populates the database with sample data for development.

#### Scenario: Seed script runs successfully
- **WHEN** `npm run db:seed` is executed
- **THEN** sample data is inserted into the database without errors

#### Scenario: Seed creates expected number of records
- **WHEN** the seed script completes
- **THEN** the database contains 3–5 wineries, 15–20 products, and 2 price lists

#### Scenario: Product images are created
- **WHEN** products are seeded
- **THEN** each product has 2–3 ProductImage records with valid URLs

#### Scenario: Stock is initialized
- **WHEN** products are seeded
- **THEN** each product has a Stock record with quantity 100–200 and reserved = 0

### Requirement: Seed Data Idempotence
The system SHALL allow the seed script to run multiple times without creating duplicate data.

#### Scenario: Re-running seed uses upsert logic
- **WHEN** the seed script is run twice
- **THEN** it uses upsert (insert or update) to avoid duplicate violations

#### Scenario: Data uniqueness is preserved
- **WHEN** the seed script runs multiple times
- **THEN** slug and sku fields remain unique; no duplicate records are created

### Requirement: Realistic Sample Data
The system SHALL populate the database with contextually realistic wine data.

#### Scenario: Wineries represent Argentine wine regions
- **WHEN** wineries are seeded
- **THEN** they include regions like Mendoza, Salta, Patagonia, Luján de Cuyo

#### Scenario: Products have realistic wine attributes
- **WHEN** products are seeded
- **THEN** each has varietal (Malbec, Cabernet, Torrontés), vintage, alcoholPct, tasting notes

#### Scenario: Price lists reflect customer types
- **WHEN** price lists are seeded
- **THEN** INDIVIDUAL list has 0% discount, CORPORATE list has 15% discount

### Requirement: Seed Script Maintenance
The system SHALL provide a script at `prisma/seed.ts` that is easy to update.

#### Scenario: Seed file is documented
- **WHEN** the seed script is reviewed
- **THEN** it includes comments explaining how to add new wineries/products

#### Scenario: Seed script is run automatically on `prisma migrate dev`
- **WHEN** a developer runs migrations locally
- **THEN** package.json postinstall or prisma.schema specifies seed execution
