import { defineConfig } from "cypress";

// End-to-end tests. Start the app first (npm run dev in the project root),
// then: npm run e2e (headless, records a video) or npm run e2e:open.
// The admin login comes from cypress.env.json (not committed) or from the
// CYPRESS_ADMIN_EMAIL / CYPRESS_ADMIN_PASSWORD environment variables.
export default defineConfig({
  e2e: {
    baseUrl: process.env.CYPRESS_BASE_URL || "http://localhost:4173",
    specPattern: "cypress/e2e/**/*.cy.js",
    supportFile: "cypress/support/e2e.js",
    viewportWidth: 1440,
    viewportHeight: 900,
  },
  video: true,
  videoCompression: 32,
  screenshotOnRunFailure: true,
});
