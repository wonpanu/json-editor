import { defineConfig, devices } from '@playwright/test'

const PORT = 3210
const isCi = process.env.CI !== undefined

/** Runs against the production build in Cloudflare's local preview. Run `npm run build` first. */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: isCi,
  retries: isCi ? 1 : 0,
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npx wrangler dev --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    env: { WRANGLER_SEND_METRICS: 'false' },
    reuseExistingServer: !isCi,
  },
})
