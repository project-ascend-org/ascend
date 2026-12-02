-- Schemas and default privileges.
--
-- public: data users reach through row-level security.
-- research and private: server code only (service_role).
--
-- Supabase grants new public objects to anon, authenticated and service_role
-- by default. Those defaults are removed so each table gets only the grants
-- its migration gives it.

create schema research;
create schema private;

revoke all on schema research, private from public;
grant usage on schema research, private to service_role;

alter default privileges in schema public
  revoke all on tables from anon, authenticated, service_role;
alter default privileges in schema public
  revoke all on sequences from anon, authenticated, service_role;
alter default privileges in schema public
  revoke all on functions from anon, authenticated, service_role;
