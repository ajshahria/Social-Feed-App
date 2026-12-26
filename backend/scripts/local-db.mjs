// Starts a local PostgreSQL (from the embedded-postgres npm package) for development and tests.
// Usage: npm run db:local   (keep it running; Ctrl+C to stop)
// It reads the port and password from DATABASE_URL in backend/.env and creates the
// dev database from .env plus the test database from .env.test.
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import EmbeddedPostgres from 'embedded-postgres';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readUrl = (file) => {
  const parsed = dotenv.config({ path: path.join(root, file), processEnv: {} }).parsed;
  return parsed?.DATABASE_URL ? new URL(parsed.DATABASE_URL) : null;
};

const dev = readUrl('.env');
const test = readUrl('.env.test');
if (!dev) throw new Error('backend/.env needs a DATABASE_URL pointing at localhost');

const dataDir = path.join(root, '.local-db');
const pg = new EmbeddedPostgres({
  databaseDir: dataDir,
  user: decodeURIComponent(dev.username),
  password: decodeURIComponent(dev.password),
  port: Number(dev.port),
  persistent: true,
  initdbFlags: ['--encoding=UTF8', '--locale=C'],
});

if (!fs.existsSync(path.join(dataDir, 'PG_VERSION'))) await pg.initialise();
await pg.start();

for (const url of [dev, test]) {
  if (!url) continue;
  const name = url.pathname.slice(1);
  try {
    await pg.createDatabase(name);
    console.log(`created database ${name}`);
  } catch {
    // already exists
  }
}

console.log(`PostgreSQL running on localhost:${dev.port}. Press Ctrl+C to stop.`);
const stop = async () => { await pg.stop(); process.exit(0); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
