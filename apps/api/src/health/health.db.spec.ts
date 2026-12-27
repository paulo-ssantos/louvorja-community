import { connect, createServer, Server, Socket } from 'node:net';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { sql } from 'kysely';
import { afterEach, describe, expect, it } from 'vitest';
import { startApp } from '../app.testing.js';
import { loadConfig } from '../config.js';
import { createDatabase } from '../database/database.js';

const { databaseUrl } = loadConfig(process.env);

/** Sits between the API and Postgres, so a test can stop the database and bring it back. */
class DatabaseProxy {
  private readonly sockets = new Set<Socket>();
  private readonly server: Server;
  private port = 0;

  constructor(target: URL) {
    this.server = createServer((client) => {
      const database = connect(Number(target.port || 5432), target.hostname);
      for (const [from, to] of [
        [client, database],
        [database, client],
      ] as const) {
        this.sockets.add(from);
        from.on('error', () => {});
        from.on('close', () => {
          this.sockets.delete(from);
          to.destroy();
        });
        from.pipe(to);
      }
    });
  }

  async start(): Promise<number> {
    await new Promise<void>((resolve) =>
      this.server.listen(this.port, '127.0.0.1', resolve),
    );
    const address = this.server.address();
    if (address === null || typeof address === 'string')
      throw new Error('The proxy has no port');
    this.port = address.port;
    return this.port;
  }

  /** Keeps the open connections, but passes nothing on, like a computer that froze. */
  silence(): void {
    for (const socket of this.sockets) socket.unpipe();
  }

  async stop(): Promise<void> {
    if (!this.server.listening) return;
    const closed = new Promise((resolve) => this.server.close(resolve));
    for (const socket of this.sockets) socket.destroy();
    await closed;
  }
}

let app: NestFastifyApplication | undefined;
let proxy: DatabaseProxy | undefined;

afterEach(async () => {
  await app?.close();
  await proxy?.stop();
  app = proxy = undefined;
});

async function startProxy(): Promise<{ proxy: DatabaseProxy; url: string }> {
  const url = new URL(databaseUrl);
  const started = (proxy = new DatabaseProxy(new URL(url)));
  url.hostname = '127.0.0.1';
  url.port = String(await started.start());
  return { proxy: started, url: url.href };
}

async function ready(api: NestFastifyApplication) {
  const response = await api.inject({ method: 'GET', url: '/health/ready' });
  return { status: response.statusCode, body: response.body };
}

const ok = { status: 200, body: '{"status":"ok"}' };
const unavailable = { status: 503, body: '{"status":"unavailable"}' };

describe('readiness with a database', () => {
  it('answers 200, then 503 while the database is stopped, then 200 after it returns', async () => {
    const { proxy, url } = await startProxy();
    const api = (app = await startApp(url));
    expect(await ready(api)).toEqual(ok);

    await proxy.stop();
    expect(await ready(api)).toEqual(unavailable);

    await proxy.start();
    expect(await ready(api)).toEqual(ok);
  });
});

it('gives up on a silent database, and does not reuse the dead connection', async () => {
  const { proxy, url } = await startProxy();
  const database = createDatabase(url, 200);
  const query = () => sql`select 1`.execute(database);

  try {
    await query();

    proxy.silence();
    await expect(query()).rejects.toMatchObject({ code: 'ETIMEDOUT' });
    await query();
  } finally {
    await database.destroy();
  }
});
