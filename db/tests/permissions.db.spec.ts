import { Client } from 'pg';
import { beforeAll, describe, expect, it } from 'vitest';

function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

const apiUrl = required('DATABASE_URL');
const migratorUrl = new URL(apiUrl);
migratorUrl.username = 'app_migrator';
migratorUrl.password = required('APP_MIGRATOR_PASSWORD');

const api = new Client({ connectionString: apiUrl });
const migrator = new Client({ connectionString: migratorUrl.href });

// Rolled back, so a statement that is wrongly allowed changes nothing.
async function attempt(statement: string) {
  await api.query('BEGIN');
  try {
    return await api.query(statement);
  } finally {
    await api.query('ROLLBACK');
  }
}

async function expectRefused(statement: string) {
  await expect(attempt(statement)).rejects.toMatchObject({ code: '42501' });
}

const removeProbes =
  'DROP TABLE IF EXISTS app.permission_probe; DROP FUNCTION IF EXISTS app.permission_probe()';

beforeAll(async () => {
  await api.connect();
  // Never try these statements as a more powerful user.
  const { rows } = await api.query('SELECT current_user AS name');
  expect(rows).toEqual([{ name: 'app_api' }]);

  await migrator.connect();
  await migrator.query(removeProbes);
  await migrator.query('CREATE TABLE app.permission_probe (id integer)');
  await migrator.query(
    "CREATE FUNCTION app.permission_probe() RETURNS integer LANGUAGE sql AS 'SELECT 1'",
  );

  return async () => {
    await migrator.query(removeProbes);
    await Promise.all([migrator.end(), api.end()]);
  };
});

describe('app_api and schemas', () => {
  it.each([
    'CREATE SCHEMA permission_probe',
    'ALTER SCHEMA app RENAME TO permission_probe',
    'ALTER SCHEMA app OWNER TO app_api',
    'DROP SCHEMA app CASCADE',
  ])('is refused: %s', expectRefused);
});

describe('app_api and tables', () => {
  it.each([
    'CREATE TABLE app.permission_probe_new (id integer)',
    'CREATE TABLE public.permission_probe_new (id integer)',
    'ALTER TABLE app.permission_probe ADD COLUMN extra text',
    'DROP TABLE app.permission_probe',
  ])('is refused: %s', expectRefused);
});

it('app_api cannot run a new function before a change allows it', () =>
  expectRefused('SELECT app.permission_probe()'));

describe('app_api and extensions', () => {
  it('cannot create one', async () => {
    // citext is on the image's supautils list, so only our setting refuses it.
    const { rows } = await api.query(
      "SELECT installed_version FROM pg_available_extensions WHERE name = 'citext'",
    );
    expect(rows).toEqual([{ installed_version: null }]);

    await expectRefused('CREATE EXTENSION citext');
  });

  it.each([
    'ALTER EXTENSION pgcrypto UPDATE',
    'DROP EXTENSION pgcrypto CASCADE',
  ])('is refused: %s', async (statement) => {
    const { rowCount } = await api.query(
      "SELECT FROM pg_extension WHERE extname = 'pgcrypto'",
    );
    expect(rowCount).toBe(1);

    await expectRefused(statement);
  });
});

describe("app_api and Supabase's schemas", () => {
  // Without USAGE, nothing inside can be read. A schema that does not exist is an error, not "false".
  it.each(['auth', 'storage', 'vault'])('cannot use %s', async (schema) => {
    const { rows } = await api.query(
      "SELECT has_schema_privilege($1, 'USAGE') AS allowed",
      [schema],
    );
    expect(rows).toEqual([{ allowed: false }]);
  });
});
