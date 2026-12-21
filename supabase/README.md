# Supabase Database Migrations

Run these SQL files in order in the **Supabase SQL Editor** (or via Supabase CLI `supabase db push`):

1. `migrations/001_initial_schema.sql` — All 22 PostgreSQL tables, constraints, indexes, `updated_at` triggers, and `auth.users` trigger.
2. `migrations/002_rls_policies.sql` — Row-Level Security policies for all 22 tables and private/public Storage buckets (`documents`, `avatars`, `property-images`).
3. `migrations/003_seed_data.sql` — Optional All-India Edition demo seed data (15 demo users, 10 demo properties, 5 demo co-buying groups).
