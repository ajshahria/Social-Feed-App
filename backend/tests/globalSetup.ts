import { execSync } from 'child_process';
import path from 'path';
import dotenv from 'dotenv';

// Bring the test database schema up to date before any test runs
export default function setup() {
  const env = dotenv.config({ path: path.resolve(__dirname, '../.env.test') }).parsed;
  if (!env?.DATABASE_URL) {
    console.warn('\n[tests] backend/.env.test has no DATABASE_URL: integration tests will be skipped.\n');
    return;
  }
  execSync('npx prisma migrate deploy', {
    cwd: path.resolve(__dirname, '..'),
    env: { ...process.env, DATABASE_URL: env.DATABASE_URL },
    stdio: 'inherit',
  });
}
