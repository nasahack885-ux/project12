/*
# ARGO Ocean Data Discovery System Database Schema
This migration creates the complete database schema for storing ARGO float data, user sessions, and chat interactions.

## Query Description: 
This operation creates the core database structure for oceanographic research data management. It establishes tables for ARGO float tracking, profile measurements, biogeochemical data, and user interaction history. The schema includes proper indexing for geospatial queries and time-series data access. No existing data will be affected as this is an initial schema creation.

## Metadata:
- Schema-Category: "Structural"
- Impact-Level: "Low"
- Requires-Backup: false
- Reversible: true

## Structure Details:
- argo_floats: Float metadata and tracking information
- argo_profiles: Individual profile measurements with spatial-temporal data
- argo_measurements: Time-series measurement data (temperature, salinity, pressure)
- argo_bgc_data: Biogeochemical sensor data (oxygen, chlorophyll, pH)
- chat_sessions: User conversation history and context
- user_preferences: User-specific settings and saved queries

## Security Implications:
- RLS Status: Enabled on all user-facing tables
- Policy Changes: Yes - row-level security policies for data access
- Auth Requirements: Authentication required for data modification, read access for anonymous users

## Performance Impact:
- Indexes: Added spatial (GiST), temporal (B-tree), and composite indexes
- Triggers: Added for automatic timestamping and data validation
- Estimated Impact: Optimized for fast geospatial and time-series queries
*/

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- Create enum types for better data integrity
CREATE TYPE float_status AS ENUM ('active', 'inactive', 'maintenance', 'end_of_mission');
CREATE TYPE platform_type AS ENUM ('APEX', 'NOVA', 'SOLO', 'NAVIS', 'PROVOR', 'ARVOR');
CREATE TYPE qc_flag AS ENUM ('no_qc', 'good', 'probably_good', 'probably_bad', 'bad', 'changed', 'not_used', 'interpolated');

-- ARGO Floats table - stores float metadata and current status
CREATE TABLE argo_floats (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    wmo_number VARCHAR(10) UNIQUE NOT NULL,
    platform_type platform_type NOT NULL,
    institution VARCHAR(100) NOT NULL,
    project_name VARCHAR(100),
    deployment_date DATE,
    deployment_location GEOMETRY(POINT, 4326),
    current_location GEOMETRY(POINT, 4326),
    current_status float_status DEFAULT 'active',
    last_location_date TIMESTAMPTZ,
    cycle_number INTEGER DEFAULT 0,
    has_bgc_sensors BOOLEAN DEFAULT FALSE,
    serial_number VARCHAR(50),
    firmware_version VARCHAR(20),
    battery_voltage REAL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ARGO Profiles table - stores individual profile information
CREATE TABLE argo_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    float_id UUID REFERENCES argo_floats(id) ON DELETE CASCADE,
    cycle_number INTEGER NOT NULL,
    profile_date TIMESTAMPTZ NOT NULL,
    location GEOMETRY(POINT, 4326) NOT NULL,
    max_pressure REAL,
    profile_quality_flag qc_flag DEFAULT 'no_qc',
    data_center VARCHAR(10),
    processing_version VARCHAR(20),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(float_id, cycle_number)
);

-- ARGO Measurements table - stores core oceanographic measurements
CREATE TABLE argo_measurements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID REFERENCES argo_profiles(id) ON DELETE CASCADE,
    pressure REAL NOT NULL,
    depth REAL,
    temperature REAL,
    salinity REAL,
    temp_qc_flag qc_flag DEFAULT 'no_qc',
    salinity_qc_flag qc_flag DEFAULT 'no_qc',
    pressure_qc_flag qc_flag DEFAULT 'no_qc',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ARGO BGC Data table - stores biogeochemical sensor data
CREATE TABLE argo_bgc_data (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID REFERENCES argo_profiles(id) ON DELETE CASCADE,
    pressure REAL NOT NULL,
    oxygen REAL,
    oxygen_saturation REAL,
    chlorophyll REAL,
    ph REAL,
    nitrate REAL,
    backscatter REAL,
    oxygen_qc_flag qc_flag DEFAULT 'no_qc',
    chlorophyll_qc_flag qc_flag DEFAULT 'no_qc',
    ph_qc_flag qc_flag DEFAULT 'no_qc',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Chat Sessions table - stores user conversation history
CREATE TABLE chat_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    session_title VARCHAR(200),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Chat Messages table - stores individual messages in conversations
CREATE TABLE chat_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES chat_sessions(id) ON DELETE CASCADE,
    message_type VARCHAR(20) NOT NULL CHECK (message_type IN ('user', 'assistant')),
    content TEXT NOT NULL,
    query_result JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User Preferences table - stores user settings and saved queries
CREATE TABLE user_preferences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    default_map_region GEOMETRY(POLYGON, 4326),
    preferred_parameters TEXT[],
    saved_queries JSONB,
    notification_settings JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id)
);

-- Create spatial and performance indexes
CREATE INDEX idx_argo_floats_location ON argo_floats USING GIST (current_location);
CREATE INDEX idx_argo_floats_wmo ON argo_floats (wmo_number);
CREATE INDEX idx_argo_floats_status ON argo_floats (current_status);
CREATE INDEX idx_argo_floats_bgc ON argo_floats (has_bgc_sensors);

CREATE INDEX idx_argo_profiles_location ON argo_profiles USING GIST (location);
CREATE INDEX idx_argo_profiles_date ON argo_profiles (profile_date);
CREATE INDEX idx_argo_profiles_float_cycle ON argo_profiles (float_id, cycle_number);

CREATE INDEX idx_argo_measurements_profile ON argo_measurements (profile_id);
CREATE INDEX idx_argo_measurements_pressure ON argo_measurements (pressure);
CREATE INDEX idx_argo_measurements_temp ON argo_measurements (temperature) WHERE temperature IS NOT NULL;
CREATE INDEX idx_argo_measurements_salinity ON argo_measurements (salinity) WHERE salinity IS NOT NULL;

CREATE INDEX idx_argo_bgc_profile ON argo_bgc_data (profile_id);
CREATE INDEX idx_argo_bgc_pressure ON argo_bgc_data (pressure);

CREATE INDEX idx_chat_sessions_user ON chat_sessions (user_id);
CREATE INDEX idx_chat_messages_session ON chat_messages (session_id);
CREATE INDEX idx_chat_messages_created ON chat_messages (created_at);

-- Create update timestamp trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply update triggers
CREATE TRIGGER update_argo_floats_updated_at BEFORE UPDATE ON argo_floats FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_chat_sessions_updated_at BEFORE UPDATE ON chat_sessions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_user_preferences_updated_at BEFORE UPDATE ON user_preferences FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security
ALTER TABLE argo_floats ENABLE ROW LEVEL SECURITY;
ALTER TABLE argo_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE argo_measurements ENABLE ROW LEVEL SECURITY;
ALTER TABLE argo_bgc_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

-- RLS Policies for ARGO data (public read access, authenticated write)
CREATE POLICY "ARGO data is publicly readable" ON argo_floats FOR SELECT USING (true);
CREATE POLICY "ARGO profiles are publicly readable" ON argo_profiles FOR SELECT USING (true);
CREATE POLICY "ARGO measurements are publicly readable" ON argo_measurements FOR SELECT USING (true);
CREATE POLICY "ARGO BGC data is publicly readable" ON argo_bgc_data FOR SELECT USING (true);

-- RLS Policies for chat data (user-specific access)
CREATE POLICY "Users can access their own chat sessions" ON chat_sessions FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can access messages from their sessions" ON chat_messages FOR ALL USING (
    EXISTS (SELECT 1 FROM chat_sessions WHERE id = session_id AND user_id = auth.uid())
);

-- RLS Policies for user preferences
CREATE POLICY "Users can manage their own preferences" ON user_preferences FOR ALL USING (auth.uid() = user_id);

-- Insert sample ARGO data for demonstration
INSERT INTO argo_floats (wmo_number, platform_type, institution, deployment_date, deployment_location, current_location, current_status, cycle_number, has_bgc_sensors) VALUES
('2901746', 'APEX', 'CSIRO', '2023-01-15', ST_SetSRID(ST_MakePoint(73.5, 15.2), 4326), ST_SetSRID(ST_MakePoint(74.1, 15.8), 4326), 'active', 156, true),
('2902123', 'NOVA', 'NOAA', '2023-02-10', ST_SetSRID(ST_MakePoint(-45.2, 30.1), 4326), ST_SetSRID(ST_MakePoint(-44.8, 29.7), 4326), 'active', 203, false),
('2902456', 'SOLO', 'IFREMER', '2023-03-05', ST_SetSRID(ST_MakePoint(2.1, 43.3), 4326), ST_SetSRID(ST_MakePoint(2.8, 43.1), 4326), 'active', 98, true),
('2901789', 'APEX', 'JMA', '2022-11-20', ST_SetSRID(ST_MakePoint(138.5, 35.2), 4326), ST_SetSRID(ST_MakePoint(139.1, 34.8), 4326), 'inactive', 267, false),
('2902789', 'NAVIS', 'INCOIS', '2023-04-12', ST_SetSRID(ST_MakePoint(68.2, 8.5), 4326), ST_SetSRID(ST_MakePoint(68.8, 9.1), 4326), 'active', 87, true);

-- Create a function to get nearby floats
CREATE OR REPLACE FUNCTION get_nearby_floats(lat REAL, lon REAL, radius_km REAL DEFAULT 100)
RETURNS TABLE (
    float_id UUID,
    wmo_number VARCHAR,
    platform_type platform_type,
    distance_km REAL,
    current_status float_status,
    has_bgc_sensors BOOLEAN
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        f.id,
        f.wmo_number,
        f.platform_type,
        ST_Distance(f.current_location, ST_SetSRID(ST_MakePoint(lon, lat), 4326)) * 111.32 AS distance_km,
        f.current_status,
        f.has_bgc_sensors
    FROM argo_floats f
    WHERE f.current_location IS NOT NULL
    AND ST_DWithin(f.current_location, ST_SetSRID(ST_MakePoint(lon, lat), 4326), radius_km / 111.32)
    ORDER BY distance_km;
END;
$$ LANGUAGE plpgsql;

-- Create a function to get float statistics
CREATE OR REPLACE FUNCTION get_float_statistics()
RETURNS TABLE (
    total_floats BIGINT,
    active_floats BIGINT,
    bgc_floats BIGINT,
    total_profiles BIGINT,
    latest_profile_date TIMESTAMPTZ
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(*) AS total_floats,
        COUNT(*) FILTER (WHERE current_status = 'active') AS active_floats,
        COUNT(*) FILTER (WHERE has_bgc_sensors = true) AS bgc_floats,
        COALESCE(SUM(cycle_number), 0) AS total_profiles,
        MAX(last_location_date) AS latest_profile_date
    FROM argo_floats;
END;
$$ LANGUAGE plpgsql;
