# Supabase Database Setup

`supabase/schema.sql` is the single canonical, idempotent SQL script for this project.

## How to Apply or Repair

1. Open your project in the **Supabase Dashboard**.
2. Go to **SQL Editor** and create a new query.
3. Paste the full contents of `supabase/schema.sql` and click **Run**.

Because every table, trigger, RLS policy, seed insert, and Data API `GRANT` / `REVOKE` statement in `supabase/schema.sql` is idempotent (`create table if not exists`, `drop policy if exists`, `on conflict do nothing`), you can safely re-run it on either a brand-new database or an existing database to create missing tables or refresh permissions and the PostgREST schema cache.
