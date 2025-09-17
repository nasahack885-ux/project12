-- Migration to fix the missing 'status' column and related functions.

-- Step 1: Create the ENUM type for float status if it doesn't already exist.
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'float_status') THEN
        CREATE TYPE public.float_status AS ENUM ('active', 'inactive', 'maintenance');
    END IF;
END$$;

-- Step 2: Add the 'status' column to the 'argo_floats' table if it doesn't exist.
ALTER TABLE public.argo_floats
ADD COLUMN IF NOT EXISTS status public.float_status NOT NULL DEFAULT 'inactive';

-- Step 3: Update existing rows to have a varied status for better visualization.
UPDATE public.argo_floats SET status = 'active' WHERE wmo IN ('1901747', '2902886', '4902345');
UPDATE public.argo_floats SET status = 'inactive' WHERE wmo = '5904233';
UPDATE public.argo_floats SET status = 'maintenance' WHERE wmo = '6901773';

-- Step 4: Drop the old function to avoid conflicts, then recreate it with the correct logic.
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
    count(*) FILTER (WHERE status = 'active') AS active_floats,
    count(*) FILTER (WHERE has_bgc = true) AS bgc_floats,
    count(*) AS total_floats
  FROM
    public.argo_floats;
END;
$$;

-- Step 5: Grant permissions to the function for API access.
GRANT EXECUTE ON FUNCTION public.get_float_statistics() TO anon, authenticated;

-- Step 6: Ensure RLS is enabled and a public read policy exists.
ALTER TABLE public.argo_floats ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read access to argo_floats" ON public.argo_floats;
CREATE POLICY "Allow public read access to argo_floats"
ON public.argo_floats
FOR SELECT
TO anon, authenticated
USING (true);
