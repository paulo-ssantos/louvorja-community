-- Verify louvorja_community:create_app_schema

BEGIN;

DO $$
BEGIN
  ASSERT has_schema_privilege('app_api', 'app', 'USAGE'), 'app_api cannot use schema app';
  ASSERT NOT has_schema_privilege('app_api', 'app', 'CREATE'), 'app_api can create in schema app';
  ASSERT (SELECT nspowner = 'app_migrator'::regrole FROM pg_namespace WHERE nspname = 'app'), 'wrong owner of schema app';
END
$$;

ROLLBACK;
