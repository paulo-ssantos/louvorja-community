import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
  process.exitCode = undefined;
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

it('refuses to start with an invalid database address', async () => {
  vi.stubEnv('DATABASE_URL', 'secret-marker');
  const printed = vi.spyOn(console, 'error').mockImplementation(() => {});

  await import('./main.js');

  expect(process.exitCode).toBe(1);
  expect(printed.mock.calls).toEqual([
    [
      'Invalid configuration: DATABASE_URL must be a postgres:// or postgresql:// address',
    ],
  ]);
});
