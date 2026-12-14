import { Button } from "../components/button";
import { createEmailContext } from "../components/context";
import { formatDay, formatDayRange, money } from "../components/format";
import { Facts, Hero, Layout, Note, Sections } from "../components/layout";
import { Address, ItemList, Progress, Totals } from "../components/order";
import type { OrderPlacedEmailProps } from "../types";

export const subject = (p: OrderPlacedEmailProps) =>
  createEmailContext(p).t.orderPlaced.subject(p.displayId);

export default function OrderPlacedEmail(p: OrderPlacedEmailProps) {
  const { t, intl, theme } = createEmailContext(p);
  const tz = theme.timeZone;
  const arrives =
    p.delivery && formatDayRange(p.delivery.from, p.delivery.to, intl, tz);

  return (
    <Layout
      {...p}
      preview={t.orderPlaced.preview(
        p.displayId,
        money(p.total, p.currency, intl),
      )}
      label={t.common.yourOrder}
      reason={t.common.orderReason(theme.storeName)}
    >
      <Hero
        eyebrow={t.orderPlaced.eyebrow(
          p.displayId,
          formatDay(p.placedAt, intl, tz),
        )}
        title={t.orderPlaced.title(p.firstName)}
        lead={t.orderPlaced.lead}
      >
        <Progress step={0} />
        <Button href={p.orderUrl}>{t.common.viewOrder}</Button>
      </Hero>
      <Sections
        sections={[
          [
            t.orderPlaced.itemsTitle,
            <>
              <ItemList items={p.items} currency={p.currency} />
              <Totals {...p} />
            </>,
          ],
          (arrives || p.shippingMethod || p.address) && [
            t.orderPlaced.deliveryTitle,
            <Facts
              rows={[
                arrives && [t.orderPlaced.estimatedDelivery, arrives],
                p.shippingMethod && [
                  t.orderPlaced.shippingMethod,
                  p.shippingMethod,
                ],
                p.address && [
                  t.orderPlaced.address,
                  <Address address={p.address} />,
                ],
              ]}
            />,
          ],
          !!p.recommended?.items.length && [
            p.recommended.title,
            <ItemList items={p.recommended.items} currency={p.currency} />,
          ],
        ]}
      />
      <Note>{t.orderPlaced.note}</Note>
    </Layout>
  );
}

OrderPlacedEmail.PreviewProps = {
  locale: "en",
  displayId: 1042,
  orderUrl: "https://shop.example/order/order_01PREVIEW/confirmed",
  storeUrl: "https://shop.example",
  placedAt: "2026-11-14T09:30:00.000Z",
  firstName: "Ana",
  currency: "eur",
  items: [
    { title: "Hyaluronic gel", variant: "30 ml", quantity: 1, total: 24.9 },
    { title: "Sun stick SPF 50", quantity: 2, total: 29.8 },
  ],
  subtotal: 54.7,
  discount: 5.47,
  shipping: 0,
  taxTotal: 8.54,
  total: 49.23,
  taxIncluded: true,
  shippingMethod: "Standard shipping",
  delivery: {
    from: "2026-11-18T09:30:00.000Z",
    to: "2026-11-20T09:30:00.000Z",
  },
  address: { name: "Ana García", lines: ["1 Main Street", "28013 Madrid"] },
} satisfies OrderPlacedEmailProps;
