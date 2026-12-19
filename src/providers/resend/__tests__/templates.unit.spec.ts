import { createElement } from "react";
import { render } from "@react-email/render";
import { defaultTemplates } from "../templates";
import { ResendEmailTemplates, type ResendEmailTemplate } from "../types";

// Every default template must render with its preview props, in both languages.
const preview = (template: ResendEmailTemplate) =>
  (template.component as unknown as { PreviewProps: Record<string, unknown> })
    .PreviewProps;

const renderTemplate = async (
  name: keyof typeof defaultTemplates,
  props: Record<string, unknown> = {},
) => {
  const template = defaultTemplates[name];
  const all = { ...preview(template), ...props };
  const subject =
    typeof template.subject === "function"
      ? template.subject(all)
      : template.subject;

  return {
    subject,
    html: await render(createElement(template.component, all)),
    text: await render(createElement(template.component, all), {
      plainText: true,
    }),
  };
};

describe("default templates", () => {
  it("has a template for every ResendEmailTemplates name", () => {
    expect(Object.keys(defaultTemplates).sort()).toEqual(
      Object.values(ResendEmailTemplates).sort(),
    );
  });

  it.each(Object.values(ResendEmailTemplates))(
    "renders %s in English and Spanish",
    async (name) => {
      const en = await renderTemplate(name, { locale: "en" });
      const es = await renderTemplate(name, { locale: "es-ES" });

      expect(en.subject).toBeTruthy();
      expect(es.subject).toBeTruthy();
      expect(es.subject).not.toBe(en.subject);
      expect(en.html).toContain('lang="en"');
      expect(es.html).toContain('lang="es"');
      expect(en.text).toContain("The Store team");
      expect(es.text).toContain("El equipo de Store");
    },
  );

  it("falls back to English for a language it doesn't have", async () => {
    const { subject } = await renderTemplate("order-placed", { locale: "fr" });

    expect(subject).toBe("Order #1042 confirmed");
  });

  describe("order-placed", () => {
    it("lists items and totals in the order's currency and locale", async () => {
      const { text } = await renderTemplate("order-placed", {
        locale: "es-ES",
      });

      expect(text).toContain("Hyaluronic gel");
      expect(text).toMatch(/24,90\s€/);
      expect(text).toMatch(/IVA incluido: 8,54\s€/);
      expect(text).toContain("Gratis");
    });

    it("lists tax as a row when prices exclude it, and the adjustments", async () => {
      const { text } = await renderTemplate("order-placed", {
        taxIncluded: false,
        adjustments: [{ label: "PayPal surcharge", amount: 1.5 }],
      });

      expect(text).toMatch(/Tax\s+€8\.54/);
      expect(text).toMatch(/PayPal surcharge\s+€1\.50/);
    });

    it("shows suggested products only when there are some", async () => {
      const withSuggestions = await renderTemplate("order-placed", {
        recommended: {
          title: "Goes well with",
          items: [
            {
              title: "Serum",
              quantity: 1,
              total: 19.9,
              href: "https://shop.test/products/serum",
            },
          ],
        },
      });
      const without = await renderTemplate("order-placed", {
        recommended: null,
      });

      expect(withSuggestions.html).toContain("Goes well with");
      expect(withSuggestions.html).toContain(
        'href="https://shop.test/products/serum"',
      );
      expect(without.html).not.toContain("Goes well with");
    });
  });

  describe("order-shipped", () => {
    it("links the tracking page from the button", async () => {
      const { html } = await renderTemplate("order-shipped");

      expect(html).toContain("Track my parcel");
      expect(html).toContain("https://carrier.example/track/TRK123456789");
    });

    it("links the order without tracking", async () => {
      const { html } = await renderTemplate("order-shipped", { tracking: [] });

      expect(html).not.toContain("Track my parcel");
      expect(html).toContain("View my order");
    });
  });

  it("order-delivered shows the return policy when given", async () => {
    const { text } = await renderTemplate("order-delivered", {
      locale: "es",
    });

    expect(text).toContain("Tienes 30 días desde la entrega para devolverlo");
  });

  describe("order-refunded", () => {
    it("shows the refund, and the running total only after an earlier one", async () => {
      const single = await renderTemplate("order-refunded", { locale: "es" });
      const partial = await renderTemplate("order-refunded", {
        refundedTotal: 20,
      });

      expect(single.subject).toBe("Te hemos devuelto el dinero del pedido nº 1042");
      expect(single.text).toMatch(/te hemos devuelto 12,50\s€/i);
      expect(single.text).not.toContain("Reembolsado en total");
      expect(partial.text).toMatch(/Refunded so far\s+€20\.00/);
    });
  });

  describe("abandoned-cart", () => {
    it("links the recovery URL and says when it is the last reminder", async () => {
      const first = await renderTemplate("abandoned-cart");
      const last = await renderTemplate("abandoned-cart", {
        reminder: { number: 3, count: 3 },
      });

      expect(first.subject).toBe("You left something in your cart");
      expect(first.html).toContain(
        'href="https://shop.example/cart/recover/cart_01PREVIEW"',
      );
      expect(first.text).toContain("€24.90");
      expect(last.subject).toBe("Your cart is about to expire");
      expect(last.text).toContain("last reminder");
    });
  });

  it("draws square corners for a square theme", async () => {
    const rounded = await renderTemplate("order-refunded");
    const square = await renderTemplate("order-refunded", {
      theme: { square: true },
    });

    expect(rounded.html).toContain("border-radius:999px");
    expect(square.html).not.toMatch(/border-radius:[1-9]/);
  });

  it("uses the theme's store name, logo and colors", async () => {
    const { subject, html } = await renderTemplate("user-invite", {
      theme: {
        storeName: "Pharmacy",
        logoUrl: "https://cdn.test/logo.png",
        colors: { primary: "#123456" },
        supportEmail: "help@pharmacy.test",
      },
    });

    expect(subject).toBe("You've been invited to the Pharmacy admin");
    expect(html).toContain('src="https://cdn.test/logo.png"');
    expect(html).toContain("#123456");
    expect(html).toContain("mailto:help@pharmacy.test");
  });
});
