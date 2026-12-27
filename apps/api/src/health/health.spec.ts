import { createServer, Server, Socket } from 'node:net';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { afterEach, describe, expect, it } from 'vitest';
import { startApp } from '../app.testing.js';

let app: NestFastifyApplication | undefined;
let server: Server | undefined;
const sockets = new Set<Socket>();

afterEach(async () => {
  await app?.close();
  for (const socket of sockets) socket.destroy();
  sockets.clear();
  server?.close();
  app = server = undefined;
});

/** Stands in for a database that misbehaves. Returns the port it listens on. */
async function listen(onConnection: (socket: Socket) => void): Promise<number> {
  const listening = createServer((socket) => {
    sockets.add(socket);
    onConnection(socket);
  });
  server = listening;
  await new Promise<void>((resolve) =>
    listening.listen(0, '127.0.0.1', resolve),
  );
  const address = listening.address();
  if (address === null || typeof address === 'string')
    throw new Error('The server has no port');
  return address.port;
}

async function closedPort(): Promise<number> {
  const port = await listen(() => {});
  server?.close();
  return port;
}

async function start(databasePort: number): Promise<NestFastifyApplication> {
  const databaseUrl = `postgres://user:secret-marker@127.0.0.1:${databasePort}/postgres`;
  app = await startApp(databaseUrl);
  return app;
}

async function get(api: NestFastifyApplication, url: string) {
  const response = await api.inject({ method: 'GET', url });
  return { status: response.statusCode, body: response.body };
}

const unavailable = { status: 503, body: '{"status":"unavailable"}' };

describe('health without a database', () => {
  it('starts and answers the liveness check without touching the database', async () => {
    let connections = 0;
    const api = await start(await listen(() => connections++));

    expect(await get(api, '/health/live')).toEqual({
      status: 200,
      body: '{"status":"ok"}',
    });
    // Neither starting nor the liveness check touches the database.
    expect(connections).toBe(0);
  });

  it('says only that it is unavailable when the database refuses the connection', async () => {
    const api = await start(await closedPort());

    expect(await get(api, '/health/ready')).toEqual(unavailable);
    expect(await get(api, '/health/live')).toEqual({
      status: 200,
      body: '{"status":"ok"}',
    });
  });

  // Waits for the whole connection limit, so it needs more than the default 5 seconds.
  it(
    'answers when the database does not respond',
    { timeout: 10_000 },
    async () => {
      const api = await start(await listen(() => {}));

      expect(await get(api, '/health/ready')).toEqual(unavailable);
    },
  );

  it('survives losing the connection in the middle of a query', async () => {
    const api = await start(
      await listen((socket) => {
        socket.once('data', () => {
          // AuthenticationOk, then ReadyForQuery, in the Postgres wire protocol.
          socket.write(
            Buffer.from('520000000800000000' + '5a0000000549', 'hex'),
          );
          socket.once('data', () => socket.destroy());
        });
      }),
    );

    expect(await get(api, '/health/ready')).toEqual(unavailable);
    expect(await get(api, '/health/live')).toMatchObject({ status: 200 });
  });
});
