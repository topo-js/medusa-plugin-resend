import path from "path";
import { medusaIntegrationTestRunner } from "@medusajs/test-utils";
import {
  createOrderWorkflow,
  refundPaymentWorkflow,
} from "@medusajs/medusa/core-flows";
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils";
import { StepResponse } from "@medusajs/framework/workflows-sdk";
import { createAdminHeaders } from "../helpers/auth";
import { startResendMock } from "../helpers/resend";
// The workflow file, not the workflows index (see AGENTS.md).
import { sendOrderPlacedEmailWorkflow } from "@topo-js/medusa-plugin-resend/workflows/send-order-placed-email";
import { sendOrderShippedEmailWorkflow } from "@topo-js/medusa-plugin-resend/workflows/send-order-shipped-email";

jest.setTimeout(120 * 1000);

// Same port as apiUrl in integration-tests/app/medusa-config.ts.
const RESEND_MOCK_PORT = 4010;

// Subscribers run after the request answers: wait for the email to reach the mock.
const waitFor = async <T>(find: () => T | undefined, timeout = 10_000) => {
  const start = Date.now();
  for (;;) {
    const found = find();
    if (found) {
      return found;
    }

    if (Date.now() - start > timeout) {
      throw new Error("Timed out waiting for the email");
    }

    await new Promise((resolve) => setTimeout(resolve, 100));
  }
};

let hookInput: { order?: { id: string }; data?: Record<string, unknown> | null } =
  {};

// A project's hook: adds suggested products to the order confirmation.
sendOrderPlacedEmailWorkflow.hooks.setEmailData(({ order, data }) => {
  hookInput = { order, data };

  return new StepResponse({
    recommended: {
      title: "Te puede interesar",
      items: [{ title: "Sérum", quantity: 1, total: 19.9 }],
    },
  });
});

medusaIntegrationTestRunner({
  cwd: path.join(__dirname, "../app"),
  env: {},
  testSuite: ({ api, getContainer }) => {
    let resend: Awaited<ReturnType<typeof startResendMock>>;

    const emailTo = (to: string, subject?: string) =>
      waitFor(() =>
        resend.requests.find(
          (r) =>
            r.body.to?.includes(to) &&
            (!subject || r.body.subject === subject),
        ),
      );

    beforeAll(async () => {
      resend = await startResendMock(RESEND_MOCK_PORT);
    });

    afterAll(async () => {
      await resend.close();
    });

    let regionId: string;

    beforeEach(async () => {
      resend.requests.length = 0;
      const [region] = await getContainer()
        .resolve(Modules.REGION)
        .createRegions([{ name: "Spain", currency_code: "eur" }]);
      regionId = region.id;
    });

    it("emails a customer password reset link to the storefront", async () => {
      await api.post("/auth/customer/emailpass/register", {
        email: "ana@example.com",
        password: "supersecret",
      });
      await api.post("/auth/customer/emailpass/reset-password", {
        identifier: "ana@example.com",
      });

      const { body } = await emailTo("ana@example.com");
      expect(body.subject).toBe("Tu enlace para cambiar la contraseña");
      expect(body.html).toContain(
        "https://shop.test/reset-password?token=",
      );
      expect(body.html).toContain("El equipo de Test Shop");
    });

    it("emails an admin user's reset link to the dashboard", async () => {
      await createAdminHeaders(getContainer(), "admin-reset@shop.test");
      await api.post("/auth/user/emailpass/reset-password", {
        identifier: "admin-reset@shop.test",
      });

      const { body } = await emailTo("admin-reset@shop.test");
      expect(body.html).toContain(
        "https://admin.shop.test/app/reset-password?token=",
      );
    });

    it("emails an invite to the admin dashboard", async () => {
      const admin = await createAdminHeaders(getContainer(), "admin-1@shop.test");

      await api.post("/admin/invites", { email: "new@shop.test" }, admin);

      const { body, headers } = await emailTo("new@shop.test");
      expect(body.subject).toBe("Te han invitado al panel de Test Shop");
      expect(body.html).toContain("https://admin.shop.test/app/invite?token=");
      expect(headers["idempotency-key"]).toBeUndefined();
    });

    it("sends the order confirmation with the hook's data and the bcc", async () => {
      const container = getContainer();
      const { result: order } = await createOrderWorkflow(container).run({
        input: {
          region_id: regionId,
          email: "buyer@example.com",
          currency_code: "eur",
          locale: "en-GB",
          shipping_address: {
            first_name: "Ana",
            last_name: "García",
            address_1: "1 Main Street",
            city: "Madrid",
            postal_code: "28013",
            country_code: "es",
          },
          items: [
            {
              title: "Hyaluronic gel",
              quantity: 2,
              unit_price: 12.5,
              is_tax_inclusive: true,
            },
          ],
        },
      });

      const { result: notification } = await sendOrderPlacedEmailWorkflow(
        container,
      ).run({
        input: { id: order.id },
      });

      expect(hookInput.order?.id).toBe(order.id);
      expect(hookInput.data).toMatchObject({ displayId: order.display_id });
      expect(notification?.data).toMatchObject({
        locale: "en-GB",
        orderUrl: `https://shop.test/pedido/${order.id}`,
        recommended: { title: "Te puede interesar" },
      });

      const { body } = await emailTo("buyer@example.com");
      expect(body.subject).toBe(`Order #${order.display_id} confirmed`);
      expect(body.bcc).toBe("orders@shop.test");
      expect(body.html).toContain("Hyaluronic gel");
      expect(body.html).toContain("Te puede interesar");
      expect(body.html).toContain(`https://shop.test/pedido/${order.id}`);
    });

    it("emails the cancellation when an order is canceled", async () => {
      const container = getContainer();
      const { result: order } = await createOrderWorkflow(container).run({
        input: {
          region_id: regionId,
          email: "cancel@example.com",
          currency_code: "eur",
          items: [{ title: "Gel", quantity: 1, unit_price: 10 }],
        },
      });

      const admin = await createAdminHeaders(container, "admin-2@test.com");
      await api.post(`/admin/orders/${order.id}/cancel`, {}, admin);

      const { body } = await emailTo("cancel@example.com");
      expect(body.subject).toBe(
        `Hemos cancelado tu pedido nº ${order.display_id}`,
      );
    });

    it("emails the parcel and its tracking number when a fulfillment ships", async () => {
      const container = getContainer();
      const { result: order } = await createOrderWorkflow(container).run({
        input: {
          region_id: regionId,
          email: "shipped@example.com",
          currency_code: "eur",
          shipping_address: {
            first_name: "Ana",
            address_1: "1 Main Street",
            city: "Madrid",
            postal_code: "28013",
            country_code: "es",
          },
          items: [
            { title: "Gel", quantity: 2, unit_price: 10 },
            { title: "Serum", quantity: 1, unit_price: 20 },
          ],
        },
      });

      const [stockLocation] = await container
        .resolve(Modules.STOCK_LOCATION)
        .createStockLocations([{ name: "Warehouse" }]);
      const gel = order.items!.find((i) => i.title === "Gel")!;
      const fulfillment = await container
        .resolve(Modules.FULFILLMENT)
        .createFulfillment({
          location_id: stockLocation.id,
          provider_id: "manual_manual",
          delivery_address: { address_1: "1 Main Street" },
          items: [
            {
              title: "Gel",
              sku: "GEL",
              quantity: 1,
              barcode: "",
              line_item_id: gel.id,
            },
          ],
          labels: [
            {
              tracking_number: "TRK1",
              tracking_url: "https://carrier.test/TRK1",
              label_url: "https://carrier.test/label",
            },
          ],
          order: {},
        });
      await container.resolve(ContainerRegistrationKeys.LINK).create({
        [Modules.ORDER]: { order_id: order.id },
        [Modules.FULFILLMENT]: { fulfillment_id: fulfillment.id },
      });

      const { result } = await sendOrderShippedEmailWorkflow(container).run({
        input: { id: fulfillment.id },
      });

      expect(result?.data).toMatchObject({
        items: [{ title: "Gel", quantity: 1 }],
        tracking: [{ number: "TRK1", url: "https://carrier.test/TRK1" }],
        address: { name: "Ana" },
      });

      const { body } = await emailTo("shipped@example.com");
      expect(body.subject).toBe(
        `Tu pedido nº ${order.display_id} va de camino`,
      );
      expect(body.html).toContain("https://carrier.test/TRK1");
      expect(body.html).not.toContain("Serum");
    });

    it("emails each refund of a captured payment", async () => {
      const container = getContainer();
      const { result: order } = await createOrderWorkflow(container).run({
        input: {
          region_id: regionId,
          email: "refund@example.com",
          currency_code: "eur",
          items: [{ title: "Gel", quantity: 2, unit_price: 10 }],
        },
      });

      const payments = container.resolve(Modules.PAYMENT);
      const [collection] = await payments.createPaymentCollections([
        { currency_code: "eur", amount: 20 },
      ]);
      await container.resolve(ContainerRegistrationKeys.LINK).create({
        [Modules.ORDER]: { order_id: order.id },
        [Modules.PAYMENT]: { payment_collection_id: collection.id },
      });
      const session = await payments.createPaymentSession(collection.id, {
        provider_id: "pp_system_default",
        currency_code: "eur",
        amount: 20,
        data: {},
      });
      const payment = await payments.authorizePaymentSession(session.id, {});
      await payments.capturePayment({ payment_id: payment.id });

      await refundPaymentWorkflow(container).run({
        input: { payment_id: payment.id, amount: 5 },
      });
      const { body: first } = await emailTo("refund@example.com");
      expect(first.subject).toBe(
        `Te hemos devuelto el dinero del pedido nº ${order.display_id}`,
      );
      expect(first.text).toMatch(/5,00\s€/);
      expect(first.text).not.toContain("Reembolsado en total");
      expect(first.text).toMatch(/Pagado\s+20,00\s€/);

      await refundPaymentWorkflow(container).run({
        input: { payment_id: payment.id, amount: 3 },
      });
      const { body: second } = await waitFor(() =>
        resend.requests.find(
          (r) =>
            r.body.to?.includes("refund@example.com") &&
            r.body.text?.includes("Reembolsado en total"),
        ),
      );
      expect(second.text).toMatch(/Reembolsado\s+3,00\s€/);
      expect(second.text).toMatch(/Reembolsado en total\s+8,00\s€/);
    });
  },
});
