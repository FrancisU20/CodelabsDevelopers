import { defineConfig } from "@playwright/test";

const PORT = 4320;
const ORIGIN = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "tests/browser",
  fullyParallel: true,
  workers: 4,
  timeout: 20_000,
  use: { baseURL: ORIGIN, channel: "chrome" },
  webServer: { command: `npx serve out -l ${PORT}`, url: ORIGIN, reuseExistingServer: false },
});
