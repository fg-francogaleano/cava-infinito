## ADDED Requirements

### Requirement: Initial Migration Generation
The system SHALL generate a Prisma migration file that creates all database tables from the schema.

#### Scenario: Migration file is created with timestamp
- **WHEN** `prisma migrate dev --name init` is executed
- **THEN** a migration file is created at `prisma/migrations/[timestamp]_init/migration.sql`

#### Scenario: Migration SQL is valid
- **WHEN** the migration SQL is inspected
- **THEN** it contains CREATE TABLE statements for all models with correct column types and constraints

#### Scenario: Migration applies successfully
- **WHEN** the migration is applied to PostgreSQL
- **THEN** all tables are created and the operation completes without errors

### Requirement: Migration Idempotence
The system SHALL ensure migrations can be applied multiple times without error.

#### Scenario: Applying migration twice produces same result
- **WHEN** a migration has already been applied and is applied again
- **THEN** the system recognizes it and skips it or applies idempotent SQL

#### Scenario: Migration history is tracked
- **WHEN** migrations are applied
- **THEN** Prisma creates a `_prisma_migrations` table to track applied migrations

### Requirement: Connection Pooling Support
The system SHALL support Supabase connection pooling for serverless environments.

#### Scenario: Migrations use DIRECT_URL to bypass pooling
- **WHEN** `prisma migrate deploy` is executed
- **THEN** it uses `DIRECT_URL` environment variable (not pooled)

#### Scenario: Runtime queries use DATABASE_URL with pooling
- **WHEN** tRPC procedures query the database
- **THEN** they use `DATABASE_URL` with PgBouncer pooled connection

### Requirement: Rollback Capability
The system SHALL support rolling back migrations if needed.

#### Scenario: Previous migration state can be restored
- **WHEN** a migration fails or needs to be reverted
- **THEN** Supabase point-in-time restore can recover the database to a previous state
