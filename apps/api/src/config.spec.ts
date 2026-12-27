import { inspect } from 'node:util';
import { describe, expect, it } from 'vitest';
import { loadConfig } from './config.js';

const databaseUrl = 'postgres://user:password@127.0.0.1:5432/postgres';

function failure(env: NodeJS.ProcessEnv): Error {
  try {
    loadConfig(env);
  } catch (error) {
    if (error instanceof Error) return error;
  }
  throw new Error('The configuration was accepted');
}

describe('loadConfig', () => {
  it('listens only on this computer, on port 3001, unless told otherwise', () => {
    expect(loadConfig({ DATABASE_URL: databaseUrl })).toEqual({
      databaseUrl,
      host: 'localhost',
      port: 3001,
    });
  });

  it('accepts the postgresql scheme, another host and another port', () => {
    const url = 'postgresql://127.0.0.1/postgres';
    expect(
      loadConfig({ DATABASE_URL: url, HOST: '0.0.0.0', PORT: '8080' }),
    ).toEqual({
      databaseUrl: url,
      host: '0.0.0.0',
      port: 8080,
    });
  });

  it('names a missing setting', () => {
    expect(failure({}).message).toBe(
      'Invalid configuration: DATABASE_URL is required',
    );
  });

  it.each([
    '',
    'secret-marker',
    'mysql://user:secret-marker@host/db',
    'postgres:secret-marker',
    'postgres://',
    'postgres:///secret-marker',
    'postgres://user:secret-marker@host:not-a-port/db',
  ])('rejects the database address %j without repeating it', (value) => {
    const error = failure({ DATABASE_URL: value });

    expect(error.message).toBe(
      'Invalid configuration: DATABASE_URL must be a postgres:// or postgresql:// address',
    );
    // inspect shows what an uncaught error would print, including causes and properties.
    expect(inspect(error)).not.toContain('secret-marker');
  });

  it.each(['', 'secret-marker', '0', '65536', '-1', '1.5', '0x10', '1e3'])(
    'rejects the port %j',
    (value) => {
      const error = failure({ DATABASE_URL: databaseUrl, PORT: value });

      expect(error.message).toBe(
        'Invalid configuration: PORT must be a whole number from 1 to 65535',
      );
      expect(inspect(error)).not.toContain('secret-marker');
    },
  );

  it('rejects an empty host', () => {
    expect(failure({ DATABASE_URL: databaseUrl, HOST: '' }).message).toBe(
      'Invalid configuration: HOST must not be empty',
    );
  });

  it('names every invalid setting at once', () => {
    const error = failure({
      DATABASE_URL: 'secret-marker',
      PORT: 'other-marker',
    });

    expect(error.message).toContain('DATABASE_URL');
    expect(error.message).toContain('PORT');
    expect(inspect(error)).not.toMatch(/secret-marker|other-marker/);
  });
});
