import { defineConfig } from "@playwright/test";
export default defineConfig({
  timeout: 15000,
  workers: 1,
  webServer:
    process.env.NEXUS_TEST_COMPOSE === "true"
      ? undefined
      : {
          command:
            "cd ../backend && python manage.py runserver 127.0.0.1:18947 --noreload",
          url: "http://127.0.0.1:18947/health",
          reuseExistingServer: false,
        },
});
