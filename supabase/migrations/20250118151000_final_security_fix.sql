/*
# Final Security Fix for FloatChat
Enables Row Level Security (RLS) on all public tables and creates proper access policies

## Query Description: 
This operation enables Row Level Security on all FloatChat tables to secure data access. 
This is a critical security requirement that ensures data is properly protected.
No existing data will be affected, but access controls will be enforced.

## Metadata:
- Schema-Category: "Safe"
- Impact-Level: "Low"
- Requires-Backup: false
- Reversible: true

## Structure Details:
- Enables RLS on: argo_floats, argo_profiles, argo_measurements, argo_bgc_data
- Creates public read policies for ARGO data (research data should be publicly accessible)
- Secures user-specific data with proper access controls

## Security Implications:
- RLS Status: Enabled
- Policy Changes: Yes
- Auth Requirements: Public read access for research data

## Performance Impact:
- Indexes: No changes
- Triggers: No changes
- Estimated Impact: Minimal performance impact from RLS policies
*/

-- Enable RLS on all ARGO data tables
ALTER TABLE public.argo_floats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.argo_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.argo_measurements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.argo_bgc_data ENABLE ROW LEVEL SECURITY;

-- Create public read policies for ARGO data (oceanographic research data is typically public)
CREATE POLICY "Public read access for argo_floats" ON public.argo_floats
  FOR SELECT USING (true);

CREATE POLICY "Public read access for argo_profiles" ON public.argo_profiles
  FOR SELECT USING (true);

CREATE POLICY "Public read access for argo_measurements" ON public.argo_measurements
  FOR SELECT USING (true);

CREATE POLICY "Public read access for argo_bgc_data" ON public.argo_bgc_data
  FOR SELECT USING (true);

-- If chat tables exist, enable RLS and create user-specific policies
DO $$
BEGIN
  -- Enable RLS on chat tables if they exist
  IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'chat_sessions') THEN
    ALTER TABLE public.chat_sessions ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "Users can access their own chat sessions" ON public.chat_sessions
      FOR ALL USING (auth.uid() = user_id);
  END IF;

  IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'chat_messages') THEN
    ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "Users can access their own chat messages" ON public.chat_messages
      FOR ALL USING (auth.uid() = (SELECT user_id FROM chat_sessions WHERE id = session_id));
  END IF;

  IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'user_preferences') THEN
    ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "Users can access their own preferences" ON public.user_preferences
      FOR ALL USING (auth.uid() = user_id);
  END IF;
END $$;

-- Grant necessary permissions
GRANT SELECT ON public.argo_floats TO anon, authenticated;
GRANT SELECT ON public.argo_profiles TO anon, authenticated;
GRANT SELECT ON public.argo_measurements TO anon, authenticated;
GRANT SELECT ON public.argo_bgc_data TO anon, authenticated;

-- Ensure function permissions are correct
GRANT EXECUTE ON FUNCTION public.get_float_statistics() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_nearby_floats(double precision, double precision, double precision) TO anon, authenticated;
