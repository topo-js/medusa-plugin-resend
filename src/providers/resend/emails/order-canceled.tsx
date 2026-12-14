import { Text } from "@react-email/components";
import { Button } from "../components/button";
import { createEmailContext } from "../components/context";
import { Hero, Layout, Sections } from "../components/layout";
import { ItemList } from "../components/order";
import type { OrderCanceledEmailProps } from "../types";

export const subject = (p: OrderCanceledEmailProps) =>
  createEmailContext(p).t.orderCanceled.subject(p.displayId);

export default function OrderCanceledEmail(p: OrderCanceledEmailProps) {
  const { t, theme, storeUrl } = createEmailContext(p);

  return (
    <Layout
      {...p}
      preview={t.orderCanceled.preview(p.displayId)}
      label={t.common.yourOrder}
      reason={t.common.orderReason(theme.storeName)}
    >
      <Hero
        eyebrow={t.orderCanceled.eyebrow(p.displayId)}
        eyebrowColor={theme.colors.danger}
        title={t.orderCanceled.title}
        lead={t.orderCanceled.lead}
      >
        {storeUrl && (
          <Button href={storeUrl}>{t.orderCanceled.backToStore}</Button>
        )}
      </Hero>
      <Sections
        sections={[
          p.items.length > 0 && [
            t.orderCanceled.itemsTitle,
            <ItemList items={p.items} />,
          ],
          [
            t.orderCanceled.unexpectedTitle,
            <Text
              style={{
                margin: 0,
                fontSize: 16,
                lineHeight: "26px",
                color: theme.colors.text,
              }}
            >
              {t.orderCanceled.unexpectedBody}
            </Text>,
          ],
        ]}
      />
    </Layout>
  );
}

OrderCanceledEmail.PreviewProps = {
  locale: "en",
  displayId: 1042,
  storeUrl: "https://shop.example",
  firstName: "Ana",
  items: [{ title: "Hyaluronic gel", variant: "30 ml", quantity: 1 }],
} satisfies OrderCanceledEmailProps;
