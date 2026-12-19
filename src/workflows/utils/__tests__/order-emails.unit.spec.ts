import { withEmailData } from "../email-data";
import {
  emailAddress,
  emailItem,
  fulfillmentItems,
  orderTotals,
  refundAmounts,
} from "../order-emails";

describe("order email mappers", () => {
  it("hides the default variant title", () => {
    expect(
      emailItem({
        title: "Gel",
        product_title: "Hyaluronic gel",
        variant_title: "Default variant",
        quantity: "2",
      }),
    ).toEqual({
      title: "Hyaluronic gel",
      variant: null,
      quantity: 2,
      thumbnail: null,
    });
  });

  it("writes the address in lines", () => {
    expect(
      emailAddress({
        first_name: "Ana",
        last_name: "García",
        address_1: "Calle Mayor 1",
        address_2: "2ºB",
        postal_code: "28013",
        city: "Madrid",
        province: "Madrid",
        country_code: "es",
      }),
    ).toEqual({
      name: "Ana García",
      lines: ["Calle Mayor 1, 2ºB", "28013 Madrid, Madrid", "ES"],
    });
    expect(emailAddress(null)).toBeNull();
  });

  it("lists totals with tax when prices include it", () => {
    const totals = orderTotals({
      currency_code: "eur",
      total: 30,
      tax_total: 5.21,
      item_subtotal: 20.66,
      original_item_total: 25,
      discount_total: 0,
      shipping_subtotal: 4.13,
      original_shipping_total: 5,
      items: [
        {
          title: "Gel",
          quantity: 2,
          unit_price: 12.5,
          subtotal: 20.66,
          is_tax_inclusive: true,
        },
      ],
    });

    expect(totals).toMatchObject({
      taxIncluded: true,
      subtotal: 25,
      shipping: 5,
      total: 30,
      items: [{ title: "Gel", total: 25 }],
    });
  });

  it("lists totals without tax when prices exclude it", () => {
    const totals = orderTotals({
      currency_code: "usd",
      total: 33,
      tax_total: 3,
      item_subtotal: 25,
      discount_total: 2.2,
      discount_tax_total: 0.2,
      shipping_subtotal: 5,
      items: [
        { title: "Gel", quantity: 2, unit_price: 12.5, subtotal: 25 },
      ],
    });

    expect(totals).toMatchObject({
      taxIncluded: false,
      subtotal: 25,
      discount: 2,
      shipping: 5,
      taxTotal: 3,
      items: [{ total: 25 }],
    });
  });

  it("lists a fulfillment's items with the order line's details", () => {
    expect(
      fulfillmentItems(
        [
          {
            id: "li_1",
            product_title: "Gel",
            variant_title: "30 ml",
            thumbnail: "https://cdn.test/gel.jpg",
            quantity: 3,
          },
        ],
        [{ line_item_id: "li_1", title: "Gel", quantity: 1 }],
      ),
    ).toEqual([
      {
        title: "Gel",
        variant: "30 ml",
        quantity: 1,
        thumbnail: "https://cdn.test/gel.jpg",
      },
    ]);
  });

  it("merges the hook's result over the email data", () => {
    const email = {
      to: "ana@example.com",
      channel: "email" as const,
      template: "order-placed" as const,
      data: { displayId: 1, firstName: "Ana" },
      trigger_type: "order.placed",
      idempotency_key: "k",
    };

    expect(
      withEmailData({ email, result: { firstName: "Anna", extra: 1 } })?.data,
    ).toEqual({ displayId: 1, firstName: "Anna", extra: 1 });
    expect(withEmailData({ email, result: undefined })?.data).toEqual(
      email.data,
    );
    expect(withEmailData({ email: null, result: {} })).toBeNull();
  });

  it("picks the payment's newest refund and adds up the order's", () => {
    const first = { id: "ref_1", amount: 5, created_at: "2026-12-01T10:00:00Z" };
    const second = { id: "ref_2", amount: "7.5", created_at: "2026-12-02T10:00:00Z" };

    expect(refundAmounts([first, second], [first, second, null])).toEqual({
      refund: second,
      amount: 7.5,
      refundedTotal: 12.5,
    });
    expect(refundAmounts([], [first])).toBeNull();
  });
});
