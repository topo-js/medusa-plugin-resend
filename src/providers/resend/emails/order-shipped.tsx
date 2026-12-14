import { Link, Text } from "@react-email/components";
import { Button } from "../components/button";
import { createEmailContext } from "../components/context";
import { formatDayRange } from "../components/format";
import {
  type FactDef,
  Facts,
  Hero,
  Layout,
  Note,
  Sections,
  useText,
} from "../components/layout";
import { Address, ItemList, Progress } from "../components/order";
import type { OrderShippedEmailProps } from "../types";

export const subject = (p: OrderShippedEmailProps) =>
  createEmailContext(p).t.orderShipped.subject(p.displayId);

const TrackingNumber = ({
  number,
  url,
}: {
  number: string;
  url?: string | null;
}) => {
  const text = useText();

  return url ? (
    <Link href={url} style={text.link}>
      {number}
    </Link>
  ) : (
    <>{number}</>
  );
};

export default function OrderShippedEmail(p: OrderShippedEmailProps) {
  const { t, intl, theme } = createEmailContext(p);
  const tracking = p.tracking ?? [];
  const trackUrl = tracking.find((x) => x.url)?.url;
  const arrives =
    p.delivery &&
    formatDayRange(p.delivery.from, p.delivery.to, intl, theme.timeZone);

  return (
    <Layout
      {...p}
      preview={t.orderShipped.preview(p.displayId)}
      label={t.common.yourOrder}
      reason={t.common.orderReason(theme.storeName)}
    >
      <Hero
        eyebrow={t.orderShipped.eyebrow(p.displayId)}
        title={t.orderShipped.title(p.firstName)}
        lead={t.orderShipped.lead}
      >
        <Progress step={1} />
        <Button href={trackUrl ?? p.orderUrl}>
          {trackUrl ? t.orderShipped.track : t.common.viewOrder}
        </Button>
      </Hero>
      <Sections
        sections={[
          (tracking.length > 0 || arrives) && [
            t.orderShipped.trackingTitle,
            <Facts
              rows={[
                arrives && [t.orderShipped.estimatedDelivery, arrives],
                ...tracking.map((x, i): FactDef => [
                  tracking.length > 1
                    ? t.orderShipped.parcel(i + 1)
                    : t.orderShipped.trackingNumber,
                  <TrackingNumber {...x} />,
                ]),
              ]}
            />,
          ],
          p.items.length > 0 && [
            t.orderShipped.itemsTitle,
            <ItemList items={p.items} />,
          ],
          p.address && [
            t.orderShipped.addressTitle,
            <Text
              style={{
                margin: 0,
                fontSize: 16,
                lineHeight: "26px",
                color: theme.colors.text,
              }}
            >
              <Address address={p.address} />
            </Text>,
          ],
        ]}
      />
      <Note>{t.orderShipped.note}</Note>
    </Layout>
  );
}

OrderShippedEmail.PreviewProps = {
  locale: "en",
  displayId: 1042,
  orderUrl: "https://shop.example/order/order_01PREVIEW/confirmed",
  firstName: "Ana",
  items: [
    { title: "Hyaluronic gel", variant: "30 ml", quantity: 1 },
    { title: "Sun stick SPF 50", quantity: 2 },
  ],
  tracking: [
    {
      number: "TRK123456789",
      url: "https://carrier.example/track/TRK123456789",
    },
  ],
  delivery: {
    from: "2026-11-18T09:30:00.000Z",
    to: "2026-11-19T09:30:00.000Z",
  },
  address: { name: "Ana García", lines: ["1 Main Street", "28013 Madrid"] },
} satisfies OrderShippedEmailProps;
