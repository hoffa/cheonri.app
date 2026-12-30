import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:14273";
const executablePath = process.env["CHROMIUM_PATH"];
export default defineConfig({
  testDir: "e2e",
  forbidOnly: true,
  workers: 1,
  retries: 0,
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    launchOptions: {
      args: ["--enable-unsafe-swiftshader"],
      ...(executablePath !== undefined && executablePath !== ""
        ? { executablePath }
        : {}),
    },
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1280, height: 720 } } },
    {
      name: "phone",
      use: {
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
        deviceScaleFactor: 2,
      },
    },
  ],
  webServer: {
    command: "vite preview --host 127.0.0.1 --port 14273 --strictPort",
    url: baseURL,
  },
});
