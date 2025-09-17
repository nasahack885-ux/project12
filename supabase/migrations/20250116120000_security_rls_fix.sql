/*
# [Security Hardening & RLS Enablement]
This migration addresses critical security advisories by enabling Row Level Security (RLS) on all public tables and establishing appropriate access policies. It also introduces user-specific data ownership for chat and preferences.

## Query Description: [This operation secures your database. It enables RLS on all application tables, ensuring that data is not publicly accessible by default. It then adds policies to allow public read access for ARGO data and user-specific access for personal data like chat history. This is a critical security upgrade and is highly recommended. No data will be lost.]

## Metadata:
- Schema-Category: "Security"
- Impact-Level: "High"
- Requires-Backup: false
- Reversible: true

## Structure Details:
- Tables Modified: `argo_floats`, `argo_profiles`, `argo_measurements`, `argo_bgc_data`, `chat_sessions`, `chat_messages`, `user_preferences`
- Columns Added: `user_id` to `chat_sessions` and `user_preferences`
- New Policies: Added for all public tables.
- Functions Updated: `get_nearby_floats`, `get_float_statistics` to set `search_path`.

## Security Implications:
- RLS Status: Enabled on all public tables.
- Policy Changes: Yes, new policies are created to govern data access.
- Auth Requirements: Policies are based on `anon`, `authenticated` roles and `auth.uid()`.

## Performance Impact:
- Indexes: Added on new `user_id` columns.
- Triggers: None.
- Estimated Impact: Negligible performance impact. RLS checks are highly optimized by PostgreSQL.
*/

-- Step 1: Add user_id columns to link data to authenticated users
ALTER TABLE public.chat_sessions ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_chat_sessions_user_id ON public.chat_sessions(user_id);

ALTER TABLE public.user_preferences ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_user_preferences_user_id ON public.user_preferences(user_id);

-- Step 2: Enable Row Level Security on all public tables
ALTER TABLE public.argo_floats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.argo_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.argo_measurements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.argo_bgc_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;

-- Step 3: Create policies for public read access to ARGO data
DROP POLICY IF EXISTS "Allow public read access to argo_floats" ON public.argo_floats;
CREATE POLICY "Allow public read access to argo_floats"
ON public.argo_floats
FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Allow public read access to argo_profiles" ON public.argo_profiles;
CREATE POLICY "Allow public read access to argo_profiles"
ON public.argo_profiles
FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Allow public read access to argo_measurements" ON public.argo_measurements;
CREATE POLICY "Allow public read access to argo_measurements"
ON public.argo_measurements
FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Allow public read access to argo_bgc_data" ON public.argo_bgc_data;
CREATE POLICY "Allow public read access to argo_bgc_data"
ON public.argo_bgc_data
FOR SELECT
USING (true);

-- Step 4: Create policies for user-specific data (chat and preferences)
-- Chat Sessions
DROP POLICY IF EXISTS "Allow users to manage their own chat sessions" ON public.chat_sessions;
CREATE POLICY "Allow users to manage their own chat sessions"
ON public.chat_sessions
FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Chat Messages
DROP POLICY IF EXISTS "Allow users to manage messages in their sessions" ON public.chat_messages;
CREATE POLICY "Allow users to manage messages in their sessions"
ON public.chat_messages
FOR ALL
USING (
  EXISTS (
    SELECT 1
    FROM public.chat_sessions cs
    WHERE cs.id = chat_messages.session_id AND cs.user_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.chat_sessions cs
    WHERE cs.id = chat_messages.session_id AND cs.user_id = auth.uid()
  )
);

-- User Preferences
DROP POLICY IF EXISTS "Allow users to manage their own preferences" ON public.user_preferences;
CREATE POLICY "Allow users to manage their own preferences"
ON public.user_preferences
FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Step 5: Secure functions by setting search_path
CREATE OR REPLACE FUNCTION public.get_nearby_floats(lat double precision, lon double precision, dist double precision)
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
RETURNS TABLE(total_floats bigint, active_floats bigint, bgc_floats bigint, inactive_floats bigint)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(*) AS total_floats,
    COUNT(*) FILTER (WHERE status = 'active') AS active_floats,
    COUNT(*) FILTER (WHERE has_bgc = true) AS bgc_floats,
    COUNT(*) FILTER (WHERE status = 'inactive') AS inactive_floats
  FROM public.argo_floats;
END;
$$;
ALTER FUNCTION public.get_float_statistics() SET search_path = public;
