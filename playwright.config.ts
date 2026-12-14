import { defineConfig, devices } from '@playwright/test';

const V12 = /(pogingen|dagafsluiting|oefenen|hervatten|startlink)\.spec\.ts/;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      testIgnore: [/mobiel\.spec\.ts/, V12],
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      testIgnore: [/mobiel\.spec\.ts/, V12],
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      testIgnore: [/mobiel\.spec\.ts/, V12],
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'desktop',
      testMatch: V12,
      use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    },
    {
      // Telefoonmaten op de geïnstalleerde Google Chrome: de Playwright-chromium
      // past niet bij deze Playwright-versie.
      name: 'mobiel',
      testMatch: /mobiel\.spec\.ts/,
      use: { ...devices['iPhone 13'], browserName: 'chromium', channel: 'chrome' },
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
  },
});
