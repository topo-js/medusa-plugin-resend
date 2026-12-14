import { Link, Text } from "@react-email/components";
import { Button } from "../components/button";
import { createEmailContext } from "../components/context";
import { Hero, Layout, Sections, useText } from "../components/layout";
import { ItemList, Progress } from "../components/order";
import type { OrderDeliveredEmailProps } from "../types";

export const subject = (p: OrderDeliveredEmailProps) =>
  createEmailContext(p).t.orderDelivered.subject(p.displayId);

const Returns = ({
  policy,
  link,
  url,
}: {
  policy?: string;
  link: string;
  url?: string | null;
}) => {
  const text = useText();

  return (
    <Text style={text.body}>
      {policy}
      {policy && url ? " " : ""}
      {url && (
        <Link href={url} style={text.link}>
          {link}
        </Link>
      )}
    </Text>
  );
};

export default function OrderDeliveredEmail(p: OrderDeliveredEmailProps) {
  const { t, theme } = createEmailContext(p);
  const policy = p.returns
    ? t.orderDelivered.returnsPolicy(p.returns.days, p.returns.free)
    : undefined;

  return (
    <Layout
      {...p}
      preview={t.orderDelivered.preview(p.displayId)}
      label={t.common.yourOrder}
      reason={t.common.orderReason(theme.storeName)}
    >
      <Hero
        eyebrow={t.orderDelivered.eyebrow(p.displayId)}
        eyebrowColor={theme.colors.accent}
        title={t.orderDelivered.title(p.firstName)}
        lead={t.orderDelivered.lead}
      >
        <Progress step={2} />
        <Button href={p.orderUrl}>{t.common.viewOrder}</Button>
      </Hero>
      <Sections
        sections={[
          p.items.length > 0 && [
            t.orderDelivered.itemsTitle,
            <ItemList items={p.items} />,
          ],
          (policy || p.returnsUrl) && [
            t.orderDelivered.returnsTitle,
            <Returns
              policy={policy}
              link={t.orderDelivered.returnsLink}
              url={p.returnsUrl}
            />,
          ],
        ]}
      />
    </Layout>
  );
}

OrderDeliveredEmail.PreviewProps = {
  locale: "en",
  displayId: 1042,
  orderUrl: "https://shop.example/order/order_01PREVIEW/confirmed",
  firstName: "Ana",
  items: [{ title: "Hyaluronic gel", variant: "30 ml", quantity: 1 }],
  returns: { days: 30, free: true },
  returnsUrl: "https://shop.example/returns",
} satisfies OrderDeliveredEmailProps;
