// @ts-check
const { defineConfig } = require('@playwright/test');
const path = require('node:path');

require('dotenv').config({ path: path.join(__dirname, '.env.test.local') });

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
  ],
  use: {
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        baseURL: 'https://vrknews.netlify.app/',
        headless: Boolean(process.env.CI),
        viewport: null,
        launchOptions: {
          args: ['--start-maximized'],
        },
      },
    },
  ],
});
