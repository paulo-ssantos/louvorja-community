import { randomUUID } from 'node:crypto';
import { sql } from 'kysely';
import { expect, it, vi } from 'vitest';
import { startApp } from '../app.testing.js';
import { loadConfig } from '../config.js';
import { createDatabase } from './database.js';

const { databaseUrl } = loadConfig(process.env);

it('leaves no connection open after the application closes', async () => {
  const name = `api-test-${randomUUID()}`;
  const url = new URL(databaseUrl);
  url.searchParams.set('application_name', name);
  const observer = createDatabase(databaseUrl);
  const openConnections = async () => {
    const { rows } = await sql<{ count: number }>`
      select count(*)::int as count from pg_stat_activity where application_name = ${name}
    `.execute(observer);
    return rows[0]?.count;
  };

  try {
    const app = await startApp(url.href);

    const response = await app.inject({ method: 'GET', url: '/health/ready' });
    expect(response.statusCode).toBe(200);
    expect(await openConnections()).toBeGreaterThan(0);

    await app.close();

    // Postgres removes the session shortly after the connection closes. Waiting less
    // than the pool's idle timeout keeps an unclosed pool from passing.
    await vi.waitFor(async () => expect(await openConnections()).toBe(0), {
      timeout: 3000,
    });
  } finally {
    await observer.destroy();
  }
});
