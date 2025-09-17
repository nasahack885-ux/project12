/*
# [Schema Hotfix] Add `status` column to `argo_floats`

This migration fixes a critical schema issue where the `status` column was missing from the `argo_floats` table, causing database function calls to fail.

## Query Description:
- Creates a new ENUM type `float_status` for standardized float statuses.
- Adds the `status` column to the `argo_floats` table with a default value.
- This change is non-destructive and safe to apply.

## Metadata:
- Schema-Category: "Structural"
- Impact-Level: "Low"
- Requires-Backup: false
- Reversible: true (by dropping the column)

## Structure Details:
- Table Affected: `public.argo_floats`
- Column Added: `status`
- Type Created: `public.float_status`

## Security Implications:
- RLS Status: Unchanged
- Policy Changes: No
- Auth Requirements: None

## Performance Impact:
- Indexes: None added
- Triggers: None added
- Estimated Impact: Negligible. A default value will be backfilled, which may take a moment on very large tables.
*/

-- Step 1: Create the ENUM type for float status if it doesn't exist.
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'float_status') THEN
        CREATE TYPE public.float_status AS ENUM ('active', 'inactive', 'maintenance');
    END IF;
END$$;

-- Step 2: Add the 'status' column to the argo_floats table if it doesn't exist.
ALTER TABLE public.argo_floats
ADD COLUMN IF NOT EXISTS status public.float_status DEFAULT 'inactive' NOT NULL;
