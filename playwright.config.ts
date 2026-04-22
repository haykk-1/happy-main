import { defineConfig, devices } from "@playwright/test";
import dotenv from "dotenv";

dotenv.config();

const baseURL = process.env.BASE_URL ?? "https://demowebshop.tricentis.com";
const headed = (process.env.HEADED ?? "false").toLowerCase() === "true";

export default defineConfig({
  testDir: "./tests",
  timeout: 90_000,
  expect: { timeout: 10_000 },

  // Parallelize tests on CI to speed up execution
  fullyParallel: true,

  // Fail the build on CI if you left test.only in the source code.
  forbidOnly: !!process.env.CI,

  // Retry on CI only.
  retries: process.env.CI ? 2 : 0,

  // Opt into extra workers on CI, but keep sane local defaults.
  workers: process.env.CI ? 4 : undefined,

  reporter: [
    ["html", { open: "never" }],
    ["list"],
    ["allure-playwright"]
  ],

  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    headless: !headed,
    actionTimeout: 10_000,
    navigationTimeout: 30_000
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] }
    }
  ]
});
