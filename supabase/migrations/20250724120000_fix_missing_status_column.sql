/*
# [Schema Fix] Add 'status' column to 'argo_floats' table

This migration fixes a critical error where the 'status' column was missing from the 'argo_floats' table, causing application queries to fail.

## Query Description:
This script adds the necessary 'float_status' ENUM type and the 'status' column to the 'argo_floats' table. It sets a default value for existing rows to prevent data integrity issues. This change is required for the application's core functionality, including statistics and map displays.

## Metadata:
- Schema-Category: ["Structural"]
- Impact-Level: ["Medium"]
- Requires-Backup: false
- Reversible: true (by dropping the column)

## Structure Details:
- Adds ENUM type: `public.float_status`
- Adds column: `public.argo_floats.status`

## Security Implications:
- RLS Status: Unchanged
- Policy Changes: No
- Auth Requirements: None

## Performance Impact:
- Indexes: None added in this script.
- Triggers: None.
- Estimated Impact: Low. The change is a metadata operation.
*/

-- Step 1: Create the ENUM type for float status.
-- We drop it first to handle cases where it might exist in an inconsistent state from a previous failed migration.
DROP TYPE IF EXISTS public.float_status CASCADE;
CREATE TYPE public.float_status AS ENUM ('active', 'inactive', 'maintenance');

-- Step 2: Add the 'status' column to the 'argo_floats' table if it doesn't exist.
-- We set a default value to ensure existing rows are valid.
ALTER TABLE public.argo_floats
ADD COLUMN IF NOT EXISTS status public.float_status DEFAULT 'inactive';

-- Step 3: Update existing rows to have a valid status.
-- This ensures the sample data is usable.
UPDATE public.argo_floats SET status = 'active' 
WHERE wmo IN ('1901747', '2902886', '4902345');

UPDATE public.argo_floats SET status = 'inactive' 
WHERE wmo = '5903245';

UPDATE public.argo_floats SET status = 'maintenance' 
WHERE wmo = '6901524';

-- Step 4: Ensure the get_float_statistics function is correct.
-- This recreates the function to ensure it uses the new status column correctly.
DROP FUNCTION IF EXISTS public.get_float_statistics();
CREATE OR REPLACE FUNCTION public.get_float_statistics()
RETURNS TABLE(active_floats bigint, bgc_floats bigint, total_floats bigint)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(*) FILTER (WHERE status = 'active') AS active_floats,
    COUNT(*) FILTER (WHERE has_bgc IS TRUE) AS bgc_floats,
    COUNT(*) AS total_floats
  FROM
    public.argo_floats;
END;
$$;

-- Grant execute permission to the function for authenticated and anonymous users
GRANT EXECUTE ON FUNCTION public.get_float_statistics() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_float_statistics() TO anon;
