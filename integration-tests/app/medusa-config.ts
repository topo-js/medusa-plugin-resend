import { createElement } from "react";
import { defineConfig } from "@medusajs/framework/utils";

// The Resend stand-in started by the specs (integration-tests/helpers/resend.ts).
const RESEND_MOCK_PORT = 4010;

const Welcome = ({ name }: { name: string }) =>
  createElement("p", null, `Hello ${name}`);

// A bare Medusa app that loads the plugin (subscribers, workflows) and its provider from the
// build in .medusa/server.
// medusaIntegrationTestRunner overrides the database settings.
module.exports = defineConfig({
  projectConfig: {
    http: {
      storeCors: "http://localhost:8000",
      adminCors: "http://localhost:9000",
      authCors: "http://localhost:8000,http://localhost:9000",
      jwtSecret: "test-jwt-secret",
      cookieSecret: "test-cookie-secret",
    },
  },
  admin: { disable: true },
  modules: [
    {
      resolve: "@medusajs/medusa/notification",
      options: {
        providers: [
          {
            resolve: "@topo-js/medusa-plugin-resend/providers/resend",
            id: "resend",
            options: {
              channels: ["email"],
              apiKey: "re_test",
              from: "Shop <hello@shop.test>",
              apiUrl: `http://localhost:${RESEND_MOCK_PORT}`,
              theme: { storeName: "Test Shop" },
              templates: {
                welcome: {
                  component: Welcome,
                  subject: (p: { name: string }) => `Welcome, ${p.name}`,
                },
              },
            },
          },
        ],
      },
    },
  ],
  plugins: [
    {
      resolve: "@topo-js/medusa-plugin-resend",
      options: {
        storefrontUrl: "https://shop.test",
        adminUrl: "https://admin.shop.test/app",
        locale: "es",
        paths: { order: "/pedido/:id" },
        emails: { "order-placed": { bcc: "orders@shop.test" } },
      },
    },
  ],
});
