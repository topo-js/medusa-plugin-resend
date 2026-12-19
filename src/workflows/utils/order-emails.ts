import type {
  EmailAddress,
  EmailItem,
  OrderPlacedEmailProps,
} from "../../providers/resend/types";

// Pure mappers from Medusa's query results to the props of the default templates.
// Totals are BigNumber objects in query results: Number() makes them plain JSON for the
// notification's `data`.

export type EmailLineItem = {
  id?: string;
  title?: string | null;
  product_title?: string | null;
  variant_title?: string | null;
  quantity?: unknown;
  unit_price?: unknown;
  subtotal?: unknown;
  thumbnail?: string | null;
  is_tax_inclusive?: boolean | null;
};

/** An order line as the emails show it. Like the storefront, hides the "Default" variant of single-variant products. */
export const emailItem = (line: EmailLineItem): EmailItem => {
  const variant = line.variant_title?.trim();

  return {
    title: line.product_title || line.title || "",
    variant: variant && !/^default/i.test(variant) ? variant : null,
    quantity: Number(line.quantity),
    thumbnail: line.thumbnail || null,
  };
};

export type EmailOrderAddress = {
  first_name?: string | null;
  last_name?: string | null;
  company?: string | null;
  address_1?: string | null;
  address_2?: string | null;
  postal_code?: string | null;
  city?: string | null;
  province?: string | null;
  country_code?: string | null;
};

export const emailAddress = (
  address?: EmailOrderAddress | null,
): EmailAddress | null => {
  if (!address) {
    return null;
  }

  const lines = [
    address.company,
    [address.address_1, address.address_2].filter(Boolean).join(", "),
    `${address.postal_code ?? ""} ${address.city ?? ""}${address.province ? `, ${address.province}` : ""}`.trim(),
    address.country_code?.toUpperCase(),
  ].filter((line): line is string => !!line);

  return {
    name: [address.first_name, address.last_name].filter(Boolean).join(" "),
    lines,
  };
};

export type EmailOrderTotals = {
  currency_code: string;
  total?: unknown;
  tax_total?: unknown;
  item_subtotal?: unknown;
  original_item_total?: unknown;
  discount_total?: unknown;
  discount_tax_total?: unknown;
  shipping_subtotal?: unknown;
  original_shipping_total?: unknown;
  items?: (EmailLineItem | null)[] | null;
};

type Totals = Pick<
  OrderPlacedEmailProps,
  | "currency"
  | "items"
  | "subtotal"
  | "discount"
  | "shipping"
  | "taxTotal"
  | "total"
  | "taxIncluded"
>;

/**
 * Items with their line totals and the order totals, listed like the storefront's cart: with tax
 * when the prices include it, so the rows add up to the total.
 */
export const orderTotals = (order: EmailOrderTotals): Totals => {
  const lines = (order.items ?? []).flatMap((i) => (i ? [i] : []));
  const taxIncluded =
    lines.length > 0 && lines.every((i) => i.is_tax_inclusive);

  return {
    currency: order.currency_code,
    items: lines.map((line) => ({
      ...emailItem(line),
      total: taxIncluded
        ? Number(line.unit_price) * Number(line.quantity)
        : Number(
            line.subtotal ?? Number(line.unit_price) * Number(line.quantity),
          ),
    })),
    subtotal: Number(
      taxIncluded ? order.original_item_total : order.item_subtotal,
    ),
    discount:
      Number(order.discount_total ?? 0) -
      (taxIncluded ? 0 : Number(order.discount_tax_total ?? 0)),
    shipping: Number(
      taxIncluded ? order.original_shipping_total : order.shipping_subtotal,
    ),
    taxTotal: Number(order.tax_total ?? 0),
    total: Number(order.total ?? 0),
    taxIncluded,
  };
};

/** The lines a fulfillment holds, with the order line's details (photo, variant). */
export const fulfillmentItems = (
  orderItems: (EmailLineItem | null)[] | null | undefined,
  fulfillmentItems:
    | ({
        line_item_id?: string | null;
        title?: string | null;
        quantity?: unknown;
      } | null)[]
    | null
    | undefined,
): EmailItem[] => {
  const lines = (orderItems ?? []).flatMap((i) => (i ? [i] : []));

  return (fulfillmentItems ?? []).flatMap((fi) =>
    fi
      ? [
          {
            ...emailItem(lines.find((l) => l.id === fi.line_item_id) ?? fi),
            quantity: Number(fi.quantity),
          },
        ]
      : [],
  );
};

/** The order's locale when it has one, else the plugin's. */
export const emailLocale = (
  orderLocale: string | null | undefined,
  fallback: string,
) => orderLocale || fallback;

export type EmailRefund = {
  id: string;
  amount?: unknown;
  created_at?: Date | string | null;
};

/**
 * The refund `payment.refunded` is about (the payment's newest) and the total refunded on the
 * order's payments so far, this one included.
 */
export const refundAmounts = (
  paymentRefunds: (EmailRefund | null)[] | null | undefined,
  allRefunds: (EmailRefund | null)[] | null | undefined,
) => {
  const newest = (paymentRefunds ?? [])
    .flatMap((r) => (r ? [r] : []))
    .sort(
      (a, b) =>
        new Date(b.created_at ?? 0).getTime() -
        new Date(a.created_at ?? 0).getTime(),
    )[0];

  if (!newest) {
    return null;
  }

  const total = (allRefunds ?? []).reduce(
    (sum, r) => sum + Number(r?.amount ?? 0),
    0,
  );

  return {
    refund: newest,
    amount: Number(newest.amount),
    refundedTotal: Math.max(total, Number(newest.amount)),
  };
};
