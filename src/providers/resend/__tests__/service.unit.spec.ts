import { createElement } from "react";
import type { ProviderSendNotificationDTO } from "@medusajs/framework/types";
import ResendNotificationProviderService from "../service";
import type { ResendOptions } from "../types";

const logger = { error: jest.fn() } as any;

const Welcome = ({ name }: { name: string }) =>
  createElement("p", null, `Hello ${name}`);

const options: ResendOptions = {
  apiKey: "re_test",
  from: "Shop <hello@shop.test>",
  templates: {
    welcome: {
      component: Welcome,
      subject: (p: { name: string }) => `Welcome, ${p.name}`,
    },
  },
};

const notification = (
  overrides: Partial<ProviderSendNotificationDTO> = {},
): ProviderSendNotificationDTO => ({
  to: "ana@example.com",
  channel: "email",
  template: "welcome",
  data: { name: "Ana" },
  ...overrides,
});

const service = (opts: Partial<ResendOptions> = {}) =>
  new ResendNotificationProviderService({ logger }, { ...options, ...opts });

let fetchMock: jest.SpyInstance;

const lastRequest = () => {
  const [url, init] = fetchMock.mock.calls.at(-1);

  return {
    url,
    headers: init.headers as Record<string, string>,
    body: JSON.parse(init.body),
  };
};

beforeEach(() => {
  fetchMock = jest
    .spyOn(global, "fetch")
    .mockResolvedValue(
      new Response(JSON.stringify({ id: "email_1" }), { status: 200 }),
    );
});

afterEach(() => {
  fetchMock.mockRestore();
  jest.clearAllMocks();
});

describe("ResendNotificationProviderService", () => {
  describe("validateOptions", () => {
    it("requires apiKey and from", () => {
      expect(() =>
        ResendNotificationProviderService.validateOptions({ from: "a@b.c" }),
      ).toThrow('"apiKey"');
      expect(() =>
        ResendNotificationProviderService.validateOptions({ apiKey: "re_" }),
      ).toThrow('"from"');
      expect(() =>
        ResendNotificationProviderService.validateOptions({
          apiKey: "re_",
          from: "a@b.c",
        }),
      ).not.toThrow();
    });
  });

  describe("send", () => {
    it("renders a registered React Email template with the data as props", async () => {
      const result = await service().send(notification());

      const { url, headers, body } = lastRequest();
      expect(url).toBe("https://api.resend.com/emails");
      expect(headers.Authorization).toBe("Bearer re_test");
      expect(body).toMatchObject({
        from: "Shop <hello@shop.test>",
        to: ["ana@example.com"],
        subject: "Welcome, Ana",
      });
      expect(body.html).toContain("Hello Ana");
      expect(body.text).toContain("Hello Ana");
      expect(body.template).toBeUndefined();
      expect(result).toEqual({ id: "email_1" });
    });

    it("accepts a fixed subject and lets content.subject override it", async () => {
      const s = service({
        templates: { welcome: { component: Welcome, subject: "Hi" } },
      });

      await s.send(notification());
      expect(lastRequest().body.subject).toBe("Hi");

      await s.send(notification({ content: { subject: "Custom" } }));
      expect(lastRequest().body.subject).toBe("Custom");
    });

    it("sends the notification's content as is", async () => {
      await service().send(
        notification({
          template: "anything",
          content: { subject: "Raw", html: "<b>Raw</b>", text: "Raw" },
        }),
      );

      const { body } = lastRequest();
      expect(body).toMatchObject({
        subject: "Raw",
        html: "<b>Raw</b>",
        text: "Raw",
      });
      expect(body.template).toBeUndefined();
    });

    it("requires a subject with content", async () => {
      await expect(
        service().send(notification({ content: { html: "<b>x</b>" } })),
      ).rejects.toThrow("content.subject");
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("uses the Resend template of that id when none is registered", async () => {
      await service().send(
        notification({ template: "loyalty-points", data: { ORDER: "1001" } }),
      );

      const { body } = lastRequest();
      expect(body.template).toEqual({
        id: "loyalty-points",
        variables: { ORDER: "1001" },
      });
      expect(body.subject).toBeUndefined();
      expect(body.html).toBeUndefined();
    });

    it("passes the notification's from and provider_data", async () => {
      await service({ replyTo: "help@shop.test" }).send(
        notification({
          from: " Other <other@shop.test> ",
          provider_data: {
            bcc: "orders@shop.test",
            tags: [{ name: "type", value: "welcome" }],
            idempotency_key: "welcome-1",
            unknown: "dropped",
          },
        }),
      );

      const { headers, body } = lastRequest();
      expect(body).toMatchObject({
        from: "Other <other@shop.test>",
        bcc: "orders@shop.test",
        reply_to: "help@shop.test",
        tags: [{ name: "type", value: "welcome" }],
      });
      expect(body.unknown).toBeUndefined();
      expect(body.idempotency_key).toBeUndefined();
      expect(headers["Idempotency-Key"]).toBe("welcome-1");
    });

    it("lets provider_data.reply_to override the replyTo option", async () => {
      await service({ replyTo: "help@shop.test" }).send(
        notification({ provider_data: { reply_to: "ana@shop.test" } }),
      );

      expect(lastRequest().body.reply_to).toBe("ana@shop.test");
    });

    it("sends attachments, inline ones with a content id", async () => {
      await service().send(
        notification({
          attachments: [
            {
              content: "SGVsbG8=",
              filename: "invoice.pdf",
              content_type: "application/pdf",
            },
            {
              content: "aW1n",
              filename: "logo.png",
              disposition: "inline",
              id: "logo",
            },
          ],
        }),
      );

      expect(lastRequest().body.attachments).toEqual([
        {
          content: "SGVsbG8=",
          filename: "invoice.pdf",
          content_type: "application/pdf",
        },
        { content: "aW1n", filename: "logo.png", content_id: "logo" },
      ]);
    });

    it("renders the plugin's default template, branded with the sender's name", async () => {
      await service().send(
        notification({
          template: "password-reset",
          data: {
            locale: "es-ES",
            email: "ana@example.com",
            url: "https://shop.test/reset-password?token=abc",
          },
        }),
      );

      const { body } = lastRequest();
      expect(body.subject).toBe("Tu enlace para cambiar la contraseña");
      expect(body.html).toContain("https://shop.test/reset-password?token=abc");
      expect(body.html).toContain("El equipo de Shop");
    });

    it("applies the theme option to the default templates", async () => {
      await service({
        theme: { storeName: "Pharmacy", colors: { primary: "#123456" } },
      }).send(
        notification({
          template: "user-invite",
          data: { email: "ana@example.com", url: "https://admin.test/invite" },
        }),
      );

      const { body } = lastRequest();
      expect(body.subject).toBe("You've been invited to the Pharmacy admin");
      expect(body.html).toContain("#123456");
    });

    it("lets the templates option replace a default template", async () => {
      await service({
        templates: {
          "password-reset": { component: Welcome, subject: "Reset" },
        },
      }).send(notification({ template: "password-reset" }));

      const { body } = lastRequest();
      expect(body.subject).toBe("Reset");
      expect(body.html).toContain("Hello Ana");
    });

    it("sends a Resend template instead of a default one with defaultTemplates: false", async () => {
      await service({ defaultTemplates: false }).send(
        notification({ template: "password-reset", data: { url: "x" } }),
      );

      expect(lastRequest().body.template).toEqual({
        id: "password-reset",
        variables: { url: "x" },
      });
    });

    it("uses the apiUrl option", async () => {
      await service({ apiUrl: "http://localhost:4010/" }).send(notification());

      expect(lastRequest().url).toBe("http://localhost:4010/emails");
    });

    it("throws and logs Resend's error", async () => {
      fetchMock.mockResolvedValue(
        new Response(
          JSON.stringify({ statusCode: 422, message: "Invalid `to` field" }),
          { status: 422 },
        ),
      );

      await expect(service().send(notification())).rejects.toThrow(
        "Resend 422: Invalid `to` field",
      );
      expect(logger.error).toHaveBeenCalled();
    });
  });
});
