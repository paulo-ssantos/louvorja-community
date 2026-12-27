import { defineConfig } from 'vitest/config';

// Variables that are already set, such as DATABASE_URL, are kept.
process.loadEnvFile(new URL('../../db/local.env', import.meta.url));

export default defineConfig({
  test: { include: ['src/**/*.db.spec.ts'] },
});
