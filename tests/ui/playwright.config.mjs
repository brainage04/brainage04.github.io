import { defineConfig } from '@playwright/test';

export const PREVIEW_PORT = 46124;
const SERVER_START_TIMEOUT_MS = 300_000;

export default defineConfig({
  testMatch: 'ui-checks.mjs',
  workers: 1,
  outputDir: 'test-results/playwright',
  webServer: {
    command: `npm run build && npm run preview -- --ignore-lock --host 127.0.0.1 --port ${PREVIEW_PORT}`,
    cwd: '../..',
    url: `http://127.0.0.1:${PREVIEW_PORT}`,
    reuseExistingServer: false,
    timeout: SERVER_START_TIMEOUT_MS,
  },
});
