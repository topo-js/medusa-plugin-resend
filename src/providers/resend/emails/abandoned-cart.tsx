import { Text } from "@react-email/components";
import { Button } from "../components/button";
import { createEmailContext } from "../components/context";
import { money } from "../components/format";
import { Hero, Layout, LinkFallback, Sections } from "../components/layout";
import { ItemList } from "../components/order";
import { emailItem } from "../../../workflows/utils/order-emails";
import type { AbandonedCartEmailProps } from "../types";

const isLast = (p: AbandonedCartEmailProps) =>
  p.reminder.number === p.reminder.count;

export const subject = (p: AbandonedCartEmailProps) =>
  createEmailContext(p).t.abandonedCart.subject(isLast(p));

// Reminder of @topo-js/medusa-plugin-abandoned-cart: its notification `data` are the props.
export default function AbandonedCartEmail(p: AbandonedCartEmailProps) {
  const { t, theme, intl } = createEmailContext(p);
  const items = p.items.map((i) => ({ ...emailItem(i), total: i.total }));

  return (
    <Layout
      {...p}
      preview={t.abandonedCart.preview}
      label={t.abandonedCart.label}
      reason={t.abandonedCart.reason(theme.storeName)}
    >
      <Hero
        eyebrow={t.abandonedCart.eyebrow}
        title={t.abandonedCart.title(p.first_name)}
        lead={isLast(p) ? t.abandonedCart.lastLead : t.abandonedCart.lead}
      >
        <Button href={p.recovery_url}>{t.abandonedCart.button}</Button>
      </Hero>
      <Sections
        sections={[
          items.length > 0 && [
            t.abandonedCart.itemsTitle,
            <>
              <ItemList items={items} currency={p.currency_code} />
              {p.item_total != null && (
                <Text
                  style={{
                    margin: "12px 0 0",
                    fontSize: 16,
                    textAlign: "right",
                    color: theme.colors.heading,
                  }}
                >
                  {t.totals.subtotal}:{" "}
                  <strong>{money(p.item_total, p.currency_code, intl)}</strong>
                </Text>
              )}
            </>,
          ],
        ]}
      />
      <LinkFallback url={p.recovery_url} />
    </Layout>
  );
}

AbandonedCartEmail.PreviewProps = {
  locale: "en",
  first_name: "Ana",
  currency_code: "eur",
  recovery_url: "https://shop.example/cart/recover/cart_01PREVIEW",
  items: [
    {
      product_title: "Hyaluronic gel",
      variant_title: "30 ml",
      quantity: 1,
      total: 24.9,
    },
  ],
  item_total: 24.9,
  reminder: { number: 1, count: 3 },
} satisfies AbandonedCartEmailProps;
