-- Run once per server as the "postgres" user. Safe to run again.
\set ON_ERROR_STOP on
\getenv migrator_password APP_MIGRATOR_PASSWORD
\getenv api_password APP_API_PASSWORD
SELECT 'CREATE ROLE app_migrator LOGIN NOINHERIT' WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_migrator') \gexec
SELECT 'CREATE ROLE app_api LOGIN NOINHERIT' WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_api') \gexec
-- The image logs statements like the next two. Without this, the passwords stay in the server's log.
SET log_statement = 'none';
SET log_min_error_statement = 'panic';
ALTER ROLE app_migrator PASSWORD :'migrator_password';
ALTER ROLE app_api PASSWORD :'api_password' CONNECTION LIMIT 40;
ALTER ROLE app_api SET statement_timeout = '30s';
ALTER ROLE app_api SET idle_in_transaction_session_timeout = '30s';
SELECT format('GRANT CONNECT, CREATE ON DATABASE %I TO app_migrator', current_database()) \gexec
SELECT format('GRANT CONNECT ON DATABASE %I TO app_api', current_database()) \gexec
