# Proposal: User Account Registration (CAV-5)

## Why
As a visitor, I need the ability to register an account so I can access personalized features, save my preferences, and manage my orders. This is a foundational step for user authentication and engagement.

## What Changes
- Implement a secure registration page for visitors.
- Create tRPC mutation for account registration.
- Sync Supabase Auth users with the `CustomerProfile` table in PostgreSQL.

## Capabilities
- **Visitor Registration**: Allow users to sign up with email and password.
- **Profile Synchronization**: Automatically create a linked `CustomerProfile` record.

## Impact
- **Database**: Add logic to handle `CustomerProfile` creation on user signup.
- **Frontend**: New registration UI at `/auth/register`.
- **API**: New tRPC endpoint `auth.register`.
