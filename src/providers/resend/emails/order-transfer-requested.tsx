import { Button } from "../components/button";
import { createEmailContext } from "../components/context";
import { Block, Facts, Hero, Layout, LinkFallback } from "../components/layout";
import type { OrderTransferRequestedEmailProps } from "../types";

export const subject = (p: OrderTransferRequestedEmailProps) =>
  createEmailContext(p).t.orderTransferRequested.subject(p.displayId);

export default function OrderTransferRequestedEmail(
  p: OrderTransferRequestedEmailProps,
) {
  const { t, theme } = createEmailContext(p);
  const copy = t.orderTransferRequested;

  return (
    <Layout
      {...p}
      preview={copy.preview(p.displayId)}
      label={t.common.yourOrder}
      reason={copy.reason(p.displayId)}
    >
      <Hero
        eyebrow={copy.eyebrow}
        title={copy.title(p.displayId)}
        lead={copy.lead(p.displayId, theme.storeName)}
      >
        <Button href={p.url}>{copy.button}</Button>
      </Hero>
      <Block style={{ padding: "36px 40px 0" }}>
        <Facts
          rows={[
            [copy.ifAccepted, copy.ifAcceptedBody],
            [t.common.notYou, copy.notYouBody],
          ]}
        />
      </Block>
      <LinkFallback url={p.url} />
    </Layout>
  );
}

OrderTransferRequestedEmail.PreviewProps = {
  locale: "en",
  displayId: 1042,
  url: "https://shop.example/order/order_123/transfer/abc",
} satisfies OrderTransferRequestedEmailProps;
