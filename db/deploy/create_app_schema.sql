-- Deploy louvorja_community:create_app_schema

BEGIN;

SET LOCAL lock_timeout = '3s';
SET LOCAL statement_timeout = '60s';

CREATE SCHEMA app;
COMMENT ON SCHEMA app IS 'Louvor JA Community application data. Changed only by Sqitch.';

REVOKE ALL ON SCHEMA app FROM PUBLIC;
GRANT USAGE ON SCHEMA app TO app_api;

-- Without this, app_api could run every function added later.
ALTER DEFAULT PRIVILEGES REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;

COMMIT;
