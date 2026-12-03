import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    setupFiles: ["./tests/setup.ts"],
    // Valores ficticios solo para pruebas: ninguna se conecta a una BD real
    env: {
      NODE_ENV: "test",
      DB_PASSWORD: "test",
      JWT_ACCESS_SECRET: "test-access-secret",
      JWT_REFRESH_SECRET: "test-refresh-secret",
      RATE_LIMIT_MAX_REQUESTS: "1000",
    },
    coverage: {
      provider: "v8",
      reporter: ["text"],
      exclude: ["node_modules/", "dist/", "tests/", "src/server.ts", "src/utils/config.ts", "src/scripts/"],
    },
  },
});
