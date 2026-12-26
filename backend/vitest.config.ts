import { defineConfig } from 'vitest/config';
import path from 'path';
import dotenv from 'dotenv';

// Integration tests run against the database in .env.test (a separate Neon branch, never production)
const testEnv = dotenv.config({ path: path.resolve(__dirname, '.env.test') }).parsed ?? {};

export default defineConfig({
  resolve: {
    alias: { '@': path.resolve(__dirname, 'src') },
  },
  test: {
    environment: 'node',
    env: {
      ...testEnv,
      NODE_ENV: 'test',
      JWT_SECRET: testEnv.JWT_SECRET ?? 'test-secret',
      // Unit tests never connect, but Prisma needs a well-formed URL to be constructed
      DATABASE_URL: testEnv.DATABASE_URL ?? 'postgresql://placeholder:placeholder@localhost:5432/placeholder',
      TEST_DB_CONFIGURED: testEnv.DATABASE_URL ? 'true' : '',
    },
    globalSetup: ['./tests/globalSetup.ts'],
    fileParallelism: false, // integration files share one database
    testTimeout: 30000,
    hookTimeout: 60000,
  },
});
