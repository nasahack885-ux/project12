/*
# [Initial FloatChat Schema]
This migration sets up the initial database schema for the FloatChat application, including tables for ARGO float data, user interactions, and helper functions for geospatial queries.

## Query Description: [This is the foundational schema for the application. It creates all necessary tables for storing oceanographic data and user chat history. It also includes sample data to populate the application for initial use. This operation is safe to run on a new database and will not affect existing data if tables do not exist.]

## Metadata:
- Schema-Category: "Structural"
- Impact-Level: "High"
- Requires-Backup: false
- Reversible: false

## Structure Details:
- New Tables: `argo_floats`, `argo_profiles`, `argo_measurements`, `argo_bgc_data`, `chat_sessions`, `chat_messages`, `user_preferences`
- New Functions: `get_nearby_floats`, `get_float_statistics`
- Extensions: `postgis`

## Security Implications:
- RLS Status: Disabled by default on new tables.
- Policy Changes: No.
- Auth Requirements: None for this initial setup.

## Performance Impact:
- Indexes: Primary keys and geospatial index on `argo_floats`.
- Triggers: None.
- Estimated Impact: Low.
*/

-- Step 1: Enable required extensions
CREATE EXTENSION IF NOT EXISTS postgis;

-- Step 2: Create ARGO data tables
CREATE TABLE IF NOT EXISTS public.argo_floats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wmo TEXT NOT NULL UNIQUE,
    location GEOGRAPHY(Point, 4326),
    status TEXT NOT NULL CHECK (status IN ('active', 'inactive', 'maintenance')),
    last_update TIMESTAMPTZ DEFAULT now(),
    cycle_number INT DEFAULT 0,
    platform TEXT,
    institution TEXT,
    has_bgc BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS argo_floats_location_idx ON public.argo_floats USING GIST (location);

CREATE TABLE IF NOT EXISTS public.argo_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    float_id UUID NOT NULL REFERENCES public.argo_floats(id) ON DELETE CASCADE,
    cycle INT NOT NULL,
    profile_date TIMESTAMPTZ NOT NULL,
    location GEOGRAPHY(Point, 4326),
    created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_argo_profiles_float_id ON public.argo_profiles(float_id);

CREATE TABLE IF NOT EXISTS public.argo_measurements (
    id BIGSERIAL PRIMARY KEY,
    profile_id UUID NOT NULL REFERENCES public.argo_profiles(id) ON DELETE CASCADE,
    pressure DOUBLE PRECISION NOT NULL,
    temperature DOUBLE PRECISION,
    salinity DOUBLE PRECISION,
    qc_flag INT DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_argo_measurements_profile_id ON public.argo_measurements(profile_id);

CREATE TABLE IF NOT EXISTS public.argo_bgc_data (
    id BIGSERIAL PRIMARY KEY,
    profile_id UUID NOT NULL REFERENCES public.argo_profiles(id) ON DELETE CASCADE,
    pressure DOUBLE PRECISION NOT NULL,
    oxygen DOUBLE PRECISION,
    chlorophyll DOUBLE PRECISION,
    ph DOUBLE PRECISION,
    qc_flag INT DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_argo_bgc_data_profile_id ON public.argo_bgc_data(profile_id);

-- Step 3: Create user interaction tables
CREATE TABLE IF NOT EXISTS public.chat_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ DEFAULT now(),
    title TEXT
);

CREATE TABLE IF NOT EXISTS public.chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES public.chat_sessions(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_chat_messages_session_id ON public.chat_messages(session_id);

CREATE TABLE IF NOT EXISTS public.user_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    map_style TEXT,
    default_parameters TEXT[],
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Step 4: Create helper functions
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

-- Step 5: Insert sample data
DO $$
DECLARE
    csiro_float_id UUID;
    noaa_float_id UUID;
    ifremer_float_id UUID;
    jma_float_id UUID;
    incois_float_id UUID;
BEGIN
    -- Insert sample floats if they don't exist
    INSERT INTO public.argo_floats (wmo, location, status, platform, institution, has_bgc)
    VALUES
        ('1901234', ST_SetSRID(ST_MakePoint(145.0, -42.0), 4326), 'active', 'APEX', 'CSIRO', true),
        ('2902345', ST_SetSRID(ST_MakePoint(-155.0, 20.0), 4326), 'active', 'SOLO', 'NOAA', false),
        ('3903456', ST_SetSRID(ST_MakePoint(-30.0, 50.0), 4326), 'inactive', 'NAVIS', 'IFREMER', true),
        ('4904567', ST_SetSRID(ST_MakePoint(135.0, 35.0), 4326), 'active', 'APEX', 'JMA', false),
        ('5905678', ST_SetSRID(ST_MakePoint(80.0, 10.0), 4326), 'maintenance', 'NOVA', 'INCOIS', true)
    ON CONFLICT (wmo) DO NOTHING;
END $$;
