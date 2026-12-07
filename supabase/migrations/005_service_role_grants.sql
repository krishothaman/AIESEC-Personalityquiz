-- Newer Supabase projects no longer grant table privileges to the API roles for tables made in
-- the SQL editor, so the backend's service_role key got "permission denied" on every table.
-- Only the backend reads and writes tables; the browser uses Supabase for sign-in alone,
-- so anon and authenticated stay without table privileges.
GRANT USAGE ON SCHEMA public TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO service_role;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO service_role;
