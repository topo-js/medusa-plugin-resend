import {
  emailOptions,
  isEmailEnabled,
  resolvePluginOptions,
  storefrontLink,
  withQuery,
} from "../options";

describe("plugin options", () => {
  const env = { ...process.env };

  afterEach(() => {
    process.env = { ...env };
  });

  it("defaults to the env vars and Medusa's local URLs", () => {
    delete process.env.STOREFRONT_URL;
    delete process.env.MEDUSA_BACKEND_URL;

    expect(resolvePluginOptions()).toMatchObject({
      storefrontUrl: "http://localhost:8000",
      adminUrl: "http://localhost:9000/app",
      locale: "en",
    });

    process.env.STOREFRONT_URL = "https://shop.test/";
    process.env.MEDUSA_BACKEND_URL = "https://api.shop.test";

    expect(resolvePluginOptions()).toMatchObject({
      storefrontUrl: "https://shop.test",
      adminUrl: "https://api.shop.test/app",
    });
  });

  it("merges the paths over the defaults", () => {
    const { paths } = resolvePluginOptions({
      paths: { order: "/pedido/:id/confirmado" },
    });

    expect(paths.order).toBe("/pedido/:id/confirmado");
    expect(paths.orderTransfer).toBe("/order/:id/transfer/:token");
  });

  it("builds storefront links from path placeholders and a query", () => {
    const options = resolvePluginOptions({
      storefrontUrl: "https://shop.test",
    });

    expect(
      storefrontLink(options, "/order/:id/transfer/:token", {
        id: "order_1",
        token: "a/b",
      }),
    ).toBe("https://shop.test/order/order_1/transfer/a%2Fb");
    expect(
      storefrontLink(options, "reset", {}, { token: "t", email: "a@b.c" }),
    ).toBe("https://shop.test/reset?token=t&email=a%40b.c");
    expect(withQuery("https://x.test/?a=1", { b: "2" })).toBe(
      "https://x.test/?a=1&b=2",
    );
  });

  it("turns emails off with false and reads their options", () => {
    const raw = {
      emails: {
        "order-canceled": false,
        "order-placed": { bcc: "shop@shop.test" },
      },
    } as const;

    expect(isEmailEnabled(raw, "order-canceled")).toBe(false);
    expect(isEmailEnabled(raw, "order-placed")).toBe(true);
    expect(isEmailEnabled(undefined, "order-placed")).toBe(true);

    const options = resolvePluginOptions(raw);
    expect(emailOptions(options, "order-placed")).toEqual({
      bcc: "shop@shop.test",
    });
    expect(emailOptions(options, "order-shipped")).toEqual({});
  });
});
