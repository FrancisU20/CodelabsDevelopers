import { defineConfig } from "@playwright/test";

const PORT = 4320;
const ORIGIN = `http://localhost:${PORT}`;
const executablePath = process.env.BROWSER_EXECUTABLE;

export default defineConfig({
  testDir: "tests/browser",
  fullyParallel: true,
  workers: 4,
  timeout: 20_000,
  use: { baseURL: ORIGIN, ...(executablePath ? { launchOptions: { executablePath } } : { channel: "chrome" }) },
  webServer: { command: `npx serve out -l ${PORT}`, url: ORIGIN, reuseExistingServer: false },
});
