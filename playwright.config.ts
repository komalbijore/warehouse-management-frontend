
import { defineConfig, devices } from "@playwright/test";

const baseURL =
  process.env.UI_BASE_URL ||
  process.env.BASE_URL ||
 `http://localhost:${process.env.PORT || 5173}`;

const isLocal = !process.env.UI_BASE_URL && !process.env.BASE_URL;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,

  reporter: [
    ["list"],
    [
      "json",
      {
        outputFile:
          process.env.PLAYWRIGHT_JSON_OUTPUT_FILE ||
          "test-results/results.json",
      },
    ],
  ],

  use: {
    ...devices["Desktop Chrome"],
    baseURL,
    headless: true,
    screenshot: "only-on-failure",
  },

  ...(isLocal
    ? {
        webServer: {
          command: "npm start",
          url: baseURL,
          reuseExistingServer: !process.env.CI,
          timeout: 60000,
        },
      }
    : {}),
});
