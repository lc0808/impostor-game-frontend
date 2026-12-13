import { defineConfig, devices } from "@playwright/test";

const BACKEND_PORT = 3100;
const FRONTEND_PORT = 5180;

export default defineConfig({
  testDir: "e2e",
  timeout: 30_000,
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${FRONTEND_PORT}`,
    ...devices["Pixel 7"],
    trace: "retain-on-failure",
  },
  webServer: [
    {
      command: "pnpm --dir ../impostor-game-backend dev",
      url: `http://localhost:${BACKEND_PORT}/health`,
      env: {
        PORT: String(BACKEND_PORT),
        CORS_ORIGIN: `http://localhost:${FRONTEND_PORT}`,
        LOG_LEVEL: "warn",
        HOST_TRANSFER_MS: "60000",
      },
      stdout: "pipe",
      reuseExistingServer: false,
    },
    {
      command: `pnpm exec vite build --outDir dist-e2e --emptyOutDir && pnpm exec vite preview --outDir dist-e2e --port ${FRONTEND_PORT} --strictPort`,
      url: `http://localhost:${FRONTEND_PORT}`,
      env: { VITE_SOCKET_URL: `http://localhost:${BACKEND_PORT}` },
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
});
