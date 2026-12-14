import path from "path";
import { medusaIntegrationTestRunner } from "@medusajs/test-utils";
import type { INotificationModuleService } from "@medusajs/framework/types";
import { Modules } from "@medusajs/framework/utils";
import { startResendMock } from "../helpers/resend";

jest.setTimeout(120 * 1000);

// Same port as apiUrl in integration-tests/app/medusa-config.ts.
const RESEND_MOCK_PORT = 4010;

medusaIntegrationTestRunner({
  cwd: path.join(__dirname, "../app"),
  env: {},
  testSuite: ({ api, getContainer }) => {
    let resend: Awaited<ReturnType<typeof startResendMock>>;
    let notifications: INotificationModuleService;

    beforeAll(async () => {
      resend = await startResendMock(RESEND_MOCK_PORT);
    });

    afterAll(async () => {
      await resend.close();
    });

    beforeEach(() => {
      resend.requests.length = 0;
      notifications = getContainer().resolve(Modules.NOTIFICATION);
    });

    describe("Resend notification provider", () => {
      it("boots the app with the plugin loaded", async () => {
        const response = await api.get("/health");

        expect(response.status).toBe(200);
      });

      it("sends an email notification rendered from a React Email template", async () => {
        const [notification] = await notifications.createNotifications([
          {
            to: "ana@example.com",
            channel: "email",
            template: "welcome",
            data: { name: "Ana" },
            provider_data: { bcc: "orders@shop.test" },
          },
        ]);

        expect(resend.requests).toHaveLength(1);
        const [{ headers, body }] = resend.requests;
        expect(headers.authorization).toBe("Bearer re_test");
        expect(body).toMatchObject({
          from: "Shop <hello@shop.test>",
          to: ["ana@example.com"],
          bcc: "orders@shop.test",
          subject: "Welcome, Ana",
        });
        expect(body.html).toContain("Hello Ana");

        const saved = await notifications.retrieveNotification(
          notification.id,
        );
        expect(saved).toMatchObject({
          provider_id: "resend",
          status: "success",
          external_id: "email_1",
        });
      });

      it("sends a Resend template when none is registered under that name", async () => {
        await notifications.createNotifications([
          {
            to: "ana@example.com",
            channel: "email",
            template: "loyalty-points",
            data: { ORDER: "1001" },
          },
        ]);

        expect(resend.requests[0].body.template).toEqual({
          id: "loyalty-points",
          variables: { ORDER: "1001" },
        });
      });

      it("marks the notification as failed when Resend rejects it", async () => {
        await expect(
          notifications.createNotifications([
            {
              to: "invalid@test.com",
              channel: "email",
              template: "welcome",
              data: { name: "Ana" },
            },
          ]),
        ).rejects.toThrow("Resend 422");

        const [failed] = await notifications.listNotifications({
          to: "invalid@test.com",
        });
        expect(failed?.status).toBe("failure");
      });
    });
  },
});
