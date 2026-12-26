import { defineConfig } from '@playwright/test'

// Local end-to-end run: starts the backend (uses backend/.env, your dev database) and the Vite app.
export default defineConfig({
  testDir: './e2e',
  testIgnore: '**/live-smoke.spec.ts',
  timeout: 60_000,
  use: { baseURL: 'http://localhost:5173', trace: 'retain-on-failure' },
  webServer: [
    {
      command: 'npm run dev',
      cwd: '../backend',
      url: 'http://localhost:9000/api/posts', // answers 401 once the server is up
      reuseExistingServer: true,
      timeout: 120_000,
    },
    {
      command: 'npx vite --port 5173 --strictPort',
      url: 'http://localhost:5173',
      env: { VITE_API_URL: 'http://localhost:9000' },
      reuseExistingServer: true,
      timeout: 120_000,
    },
  ],
})
