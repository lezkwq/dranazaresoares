import { defineConfig } from '@playwright/test';

const remote = process.env.SITE_BASE_URL;
const baseURL = remote ?? `http://127.0.0.1:${process.env.PORT ?? '4173'}`;

export default defineConfig({
  testDir: './tests',
  workers: 2,
  reporter: 'list',
  use: { baseURL, reducedMotion: 'reduce', trace: 'retain-on-failure' },
  projects: [
    { name: 'Chromium', use: { browserName: 'chromium', channel: 'chrome' } },
    { name: 'WebKit', use: { browserName: 'webkit' } },
  ],
  webServer: remote ? undefined : {
    command: 'node scripts/preview.mjs',
    url: baseURL,
    reuseExistingServer: true,
  },
});
