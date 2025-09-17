/*
# Fix Function Conflict and Complete Schema Setup
This migration resolves the get_float_statistics function conflict and ensures proper schema setup.

## Query Description: 
This operation will drop and recreate the get_float_statistics function to match the expected return type.
This is a safe operation that only affects the function definition, not the data.
No backup is required as this only modifies function definitions.

## Metadata:
- Schema-Category: "Safe"
- Impact-Level: "Low" 
- Requires-Backup: false
- Reversible: true

## Structure Details:
- Drops existing get_float_statistics function
- Recreates function with correct return type
- Ensures proper search_path for security

## Security Implications:
- RLS Status: No changes to RLS
- Policy Changes: No
- Auth Requirements: No changes

## Performance Impact:
- Indexes: No changes
- Triggers: No changes  
- Estimated Impact: Minimal - only function definition
*/

-- Step 1: Drop existing function to avoid conflict
DROP FUNCTION IF EXISTS public.get_float_statistics();

-- Step 2: Recreate function with correct return type and secure search_path
CREATE OR REPLACE FUNCTION public.get_float_statistics()
RETURNS TABLE(
  active_floats bigint,
  bgc_floats bigint,
  total_floats bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(*) FILTER (WHERE status = 'active') as active_floats,
    COUNT(*) FILTER (WHERE has_bgc = true) as bgc_floats,
    COUNT(*) as total_floats
  FROM public.argo_floats;
END;
$$;

-- Step 3: Ensure get_nearby_floats function exists with proper security
CREATE OR REPLACE FUNCTION public.get_nearby_floats(
    lat double precision, 
    lon double precision, 
    dist double precision
)
RETURNS SETOF argo_floats
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT *
  FROM public.argo_floats
  WHERE ST_DWithin(
    location,
    ST_SetSRID(ST_MakePoint(lon, lat), 4326),
    dist
  );
END;
$$;

-- Step 4: Grant necessary permissions
GRANT EXECUTE ON FUNCTION public.get_float_statistics() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_nearby_floats(double precision, double precision, double precision) TO anon, authenticated;
