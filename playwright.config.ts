import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  // Fail the CI run if a test.only was committed by accident.
  forbidOnly: !!process.env.CI,
  // The demo app is a live site, so allow one retry in CI for network blips.
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['./reporters/StepsReporter.ts']],
  use: {
    baseURL: 'https://create-asana-like-pr-39y5.bolt.host',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
