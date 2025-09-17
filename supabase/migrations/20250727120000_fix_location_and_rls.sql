/*
# [Fix] Correct Geo-Spatial Column and Apply Security Policies
This migration addresses critical issues from the previous attempts:
1. Corrects the `location` column in `argo_floats` to `GEOMETRY(Point, 4326)` to resolve PostGIS function errors.
2. Enables Row Level Security (RLS) on all public tables to fix a critical security vulnerability.
3. Implements security policies for all tables, ensuring public data is readable and user-specific data is private.
4. Sets a secure `search_path` for database functions to mitigate security warnings.

## Query Description:
This is a critical update. It modifies table structures, enables security, and creates access policies. The `location` column in `argo_floats` will be replaced, which may cause data loss in that column if any exists. RLS will be enforced, restricting data access based on the defined policies.

## Metadata:
- Schema-Category: "Dangerous"
- Impact-Level: "High"
- Requires-Backup: true
- Reversible: false

## Structure Details:
- Table `public.argo_floats`:
  - `location` column type changed to `GEOMETRY(Point, 4326)`.
  - RLS enabled with a public read policy.
- Tables `public.argo_profiles`, `public.argo_measurements`, `public.argo_bgc_data`:
  - RLS enabled with public read policies.
- Tables `public.chat_sessions`, `public.chat_messages`, `public.user_preferences`:
  - RLS enabled with policies to restrict access to the record owner.
  - `user_id` column added to link to `auth.users`.
- Functions `public.get_nearby_floats`, `public.get_float_statistics`:
  - `search_path` is set to `public`.

## Security Implications:
- RLS Status: Enabled on all public tables.
- Policy Changes: Yes, new policies are created for all tables to enforce data access rules.
- Auth Requirements: Policies differentiate between anonymous and authenticated users.

## Performance Impact:
- Indexes: Spatial index on `location` is recreated for performance.
- Triggers: None
- Estimated Impact: Minimal performance impact, significant security improvement.
*/

-- Step 1: Fix the `location` column in `argo_floats` table.
ALTER TABLE public.argo_floats DROP COLUMN IF EXISTS location;
ALTER TABLE public.argo_floats ADD COLUMN location GEOMETRY(Point, 4326);
DROP INDEX IF EXISTS argo_floats_location_idx;
CREATE INDEX argo_floats_location_idx ON public.argo_floats USING GIST (location);

-- Step 2: Update database functions with secure search path and correct types.
CREATE OR REPLACE FUNCTION public.get_nearby_floats(
    lat double precision, 
    lon double precision, 
    dist double precision
)
RETURNS SETOF argo_floats
LANGUAGE plpgsql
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
ALTER FUNCTION public.get_nearby_floats(double precision, double precision, double precision) SET search_path = public;

CREATE OR REPLACE FUNCTION public.get_float_statistics()
RETURNS TABLE(
  total_floats BIGINT,
  active_floats BIGINT,
  inactive_floats BIGINT,
  bgc_floats BIGINT
)
LANGUAGE sql
AS $$
  SELECT
    COUNT(*) AS total_floats,
    COUNT(*) FILTER (WHERE status = 'active') AS active_floats,
    COUNT(*) FILTER (WHERE status = 'inactive') AS inactive_floats,
    COUNT(*) FILTER (WHERE has_bgc = TRUE) AS bgc_floats
  FROM public.argo_floats;
$$;
ALTER FUNCTION public.get_float_statistics() SET search_path = public;

-- Step 3: Link user-specific tables to auth.users
ALTER TABLE public.chat_sessions
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.chat_messages
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.user_preferences
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Step 4: Enable Row Level Security (RLS) on all tables.
ALTER TABLE public.argo_floats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.argo_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.argo_measurements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.argo_bgc_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;

-- Step 5: Create policies for public read access to ARGO data.
DROP POLICY IF EXISTS "Public can read ARGO float data" ON public.argo_floats;
CREATE POLICY "Public can read ARGO float data" ON public.argo_floats
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can read ARGO profile data" ON public.argo_profiles;
CREATE POLICY "Public can read ARGO profile data" ON public.argo_profiles
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can read ARGO measurement data" ON public.argo_measurements;
CREATE POLICY "Public can read ARGO measurement data" ON public.argo_measurements
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can read ARGO BGC data" ON public.argo_bgc_data;
CREATE POLICY "Public can read ARGO BGC data" ON public.argo_bgc_data
  FOR SELECT USING (true);

-- Step 6: Create policies for user-specific data.
DROP POLICY IF EXISTS "Users can manage their own chat sessions" ON public.chat_sessions;
CREATE POLICY "Users can manage their own chat sessions" ON public.chat_sessions
  FOR ALL USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can manage their own chat messages" ON public.chat_messages;
CREATE POLICY "Users can manage their own chat messages" ON public.chat_messages
  FOR ALL USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can manage their own preferences" ON public.user_preferences;
CREATE POLICY "Users can manage their own preferences" ON public.user_preferences
  FOR ALL USING (auth.uid() = user_id);
