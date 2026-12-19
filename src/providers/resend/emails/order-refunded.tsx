import { Button } from "../components/button";
import { createEmailContext } from "../components/context";
import { money } from "../components/format";
import { Facts, Hero, Layout, Note, Sections } from "../components/layout";
import type { OrderRefundedEmailProps } from "../types";

export const subject = (p: OrderRefundedEmailProps) =>
  createEmailContext(p).t.orderRefunded.subject(p.displayId);

export default function OrderRefundedEmail(p: OrderRefundedEmailProps) {
  const { t, intl, theme } = createEmailContext(p);
  const m = (amount: number) => money(amount, p.currency, intl);

  return (
    <Layout
      {...p}
      preview={t.orderRefunded.preview(p.displayId, m(p.amount))}
      label={t.common.yourOrder}
      reason={t.common.orderReason(theme.storeName)}
    >
      <Hero
        eyebrow={t.orderRefunded.eyebrow(p.displayId)}
        eyebrowColor={theme.colors.accent}
        title={t.orderRefunded.title(m(p.amount))}
        lead={t.orderRefunded.lead}
      >
        <Button href={p.orderUrl}>{t.common.viewOrder}</Button>
      </Hero>
      <Sections
        sections={[
          [
            t.orderRefunded.detailsTitle,
            <Facts
              rows={[
                [t.orderRefunded.amount, m(p.amount)],
                // Only worth a row after an earlier partial refund.
                p.refundedTotal > p.amount && [
                  t.orderRefunded.refundedTotal,
                  m(p.refundedTotal),
                ],
                [t.orderRefunded.paidTotal, m(p.paidTotal)],
              ]}
            />,
          ],
        ]}
      />
      <Note>{t.orderRefunded.note}</Note>
    </Layout>
  );
}

OrderRefundedEmail.PreviewProps = {
  locale: "en",
  displayId: 1042,
  orderUrl: "https://shop.example/order/order_01PREVIEW/confirmed",
  firstName: "Ana",
  currency: "eur",
  amount: 12.5,
  refundedTotal: 12.5,
  paidTotal: 49.8,
} satisfies OrderRefundedEmailProps;
