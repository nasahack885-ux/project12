/*
# [SECURITY &amp; SCHEMA CORRECTION] Enable RLS and Fix Column Name Error
This migration script corrects a previous error and enhances database security.
It enables Row Level Security (RLS) on all public tables, fixes a column name typo
in a function, and sets secure search paths for all functions.

## Query Description:
This is a critical security update. It enables RLS on all tables to ensure data privacy.
It also fixes an error from the previous migration where the column 'location' was
incorrectly referenced instead of 'current_location'. This script is safe to run and
replaces the previously failed migration. No data will be lost.

## Metadata:
- Schema-Category: ["Structural", "Security"]
- Impact-Level: ["High"]
- Requires-Backup: false
- Reversible: true

## Structure Details:
- Enables RLS for: argo_floats, argo_profiles, argo_measurements, argo_bgc_data, chat_sessions, chat_messages, user_preferences.
- Creates SELECT policies for public data (argo_* tables).
- Creates policies to restrict access to user-specific data (chat_*, user_preferences).
- Alters functions `get_nearby_floats` and `get_float_statistics` to set a secure `search_path`.
- Corrects the `get_nearby_floats` function to use `current_location`.

## Security Implications:
- RLS Status: Enabled on all public tables.
- Policy Changes: Yes, policies are created for all tables to enforce data access rules.
- Auth Requirements: Policies are based on `auth.uid()`, linking data to authenticated users.
*/

-- Step 1: Enable Row Level Security on all relevant tables
ALTER TABLE public.argo_floats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.argo_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.argo_measurements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.argo_bgc_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;

-- Step 2: Create policies for public read access on ARGO data tables
-- Drop existing policies if they exist from a partial run, to ensure idempotency
DROP POLICY IF EXISTS "Allow public read access on argo_floats" ON public.argo_floats;
CREATE POLICY "Allow public read access on argo_floats"
ON public.argo_floats FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Allow public read access on argo_profiles" ON public.argo_profiles;
CREATE POLICY "Allow public read access on argo_profiles"
ON public.argo_profiles FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Allow public read access on argo_measurements" ON public.argo_measurements;
CREATE POLICY "Allow public read access on argo_measurements"
ON public.argo_measurements FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Allow public read access on argo_bgc_data" ON public.argo_bgc_data;
CREATE POLICY "Allow public read access on argo_bgc_data"
ON public.argo_bgc_data FOR SELECT
TO anon, authenticated
USING (true);

-- Step 3: Create policies for user-specific tables
-- First, ensure user_id columns exist before creating policies on them.
ALTER TABLE public.chat_sessions ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id);
ALTER TABLE public.user_preferences ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id);

-- Policies for chat_sessions
DROP POLICY IF EXISTS "Allow users to manage their own chat sessions" ON public.chat_sessions;
CREATE POLICY "Allow users to manage their own chat sessions"
ON public.chat_sessions FOR ALL
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Policies for chat_messages
DROP POLICY IF EXISTS "Allow users to manage messages in their own sessions" ON public.chat_messages;
CREATE POLICY "Allow users to manage messages in their own sessions"
ON public.chat_messages FOR ALL
TO authenticated
USING (
  session_id IN (
    SELECT id FROM public.chat_sessions WHERE user_id = auth.uid()
  )
)
WITH CHECK (
  session_id IN (
    SELECT id FROM public.chat_sessions WHERE user_id = auth.uid()
  )
);

-- Policies for user_preferences
DROP POLICY IF EXISTS "Allow users to manage their own preferences" ON public.user_preferences;
CREATE POLICY "Allow users to manage their own preferences"
ON public.user_preferences FOR ALL
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);


-- Step 4: Correct and Secure Database Functions
-- Recreate the function to fix the column name and set the search_path
DROP FUNCTION IF EXISTS public.get_nearby_floats(double precision, double precision, integer);
CREATE OR REPLACE FUNCTION public.get_nearby_floats(
  p_lat double precision,
  p_lon double precision,
  p_limit integer
)
RETURNS SETOF public.argo_floats AS $$
BEGIN
  RETURN QUERY
  SELECT *
  FROM public.argo_floats
  ORDER BY
    current_location &lt;-> ST_SetSRID(ST_MakePoint(p_lon, p_lat), 4326)
  LIMIT p_limit;
END;
$$ LANGUAGE plpgsql STABLE;

-- Secure the search path for the function
ALTER FUNCTION public.get_nearby_floats(double precision, double precision, integer) SET search_path = public, extensions;


-- Secure the search path for the other function
DROP FUNCTION IF EXISTS public.get_float_statistics();
CREATE OR REPLACE FUNCTION public.get_float_statistics()
RETURNS TABLE(
    total_floats BIGINT,
    active_floats BIGINT,
    bgc_floats BIGINT,
    total_profiles BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        COUNT(*) AS total_floats,
        COUNT(*) FILTER (WHERE status = 'active') AS active_floats,
        COUNT(*) FILTER (WHERE has_bgc = true) AS bgc_floats,
        SUM(current_cycle) AS total_profiles
    FROM
        public.argo_floats;
END;
$$ LANGUAGE plpgsql STABLE;

-- Secure the search path for the function
ALTER FUNCTION public.get_float_statistics() SET search_path = public;

-- Final confirmation message for the migration log
COMMENT ON TABLE public.argo_floats IS 'RLS enabled and policies applied. Functions secured.';
