import { defineConfig } from '@playwright/test'

// Read-only smoke test of the live deployment. Never signs up, posts or changes anything.
export default defineConfig({
  testDir: './e2e',
  testMatch: '**/live-smoke.spec.ts',
  timeout: 90_000, // Render free tier can take ~1 minute to wake up
  retries: 1,
})
