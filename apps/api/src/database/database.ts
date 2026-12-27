import { Socket } from 'node:net';
import { Logger } from '@nestjs/common';
import { Kysely, PostgresDialect } from 'kysely';
import { Pool } from 'pg';

const CONNECTION_TIMEOUT_MS = 4_000;
const SILENCE_TIMEOUT_MS = 60_000;

const logger = new Logger('Database');

/** Safe to log. The error itself can carry the address and the credentials. */
export function errorCode(error: unknown): string {
  return error instanceof Error && 'code' in error
    ? String(error.code)
    : 'unknown';
}

/** Creates the pool without connecting. The first query opens the first connection. */
export function createDatabase(
  databaseUrl: string,
  silenceTimeoutMs = SILENCE_TIMEOUT_MS,
): Kysely<unknown> {
  const pool = new Pool({
    connectionString: databaseUrl,
    connectionTimeoutMillis: CONNECTION_TIMEOUT_MS,
    // Closes a connection whose database went silent, so the query fails and the pool opens
    // a new one. The driver's own query_timeout would keep the dead connection in the pool.
    stream: () => {
      const socket = new Socket();
      return socket.setTimeout(silenceTimeoutMs, () => {
        const error = new Error('The database stopped answering');
        socket.destroy(Object.assign(error, { code: 'ETIMEDOUT' }));
      });
    },
  });

  pool.on('error', (error) => {
    logger.warn(`Idle database connection failed (code: ${errorCode(error)})`);
  });
  // The pool stops listening to a connection while it is in use. Without this, losing it
  // then crashes the process. The running query already fails with the same error.
  pool.on('connect', (client) => {
    client.on('error', () => {});
  });

  return new Kysely<unknown>({ dialect: new PostgresDialect({ pool }) });
}
