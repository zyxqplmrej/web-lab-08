import { defineConfig } from '@playwright/test';

const port = Number(process.env.PORT) || 3000;
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  use: { baseURL, browserName: 'chromium', trace: 'retain-on-failure' },
  reporter: [['list'], ['html', { open: 'never' }]],
  webServer: { command: 'npm start', url: baseURL, reuseExistingServer: false }
});
