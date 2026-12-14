import { Button } from "../components/button";
import { createEmailContext } from "../components/context";
import { formatDateTime } from "../components/format";
import { Block, Facts, Hero, Layout, LinkFallback } from "../components/layout";
import type { EmailVerificationEmailProps } from "../types";

export const subject = (p: EmailVerificationEmailProps) => {
  const { t, theme } = createEmailContext(p);

  return t.emailVerification.subject(theme.storeName);
};

export default function EmailVerificationEmail(p: EmailVerificationEmailProps) {
  const { t, theme, intl } = createEmailContext(p);
  const copy = t.emailVerification;

  return (
    <Layout
      {...p}
      preview={copy.preview(theme.storeName)}
      label={t.common.yourAccount}
      reason={copy.reason(theme.storeName)}
    >
      <Hero
        eyebrow={copy.eyebrow}
        title={copy.title}
        lead={copy.lead(theme.storeName)}
      >
        <Button href={p.url}>{copy.button}</Button>
      </Hero>
      <Block style={{ padding: "36px 40px 0" }}>
        <Facts
          rows={[
            p.expiresAt && [
              t.common.validity,
              t.common.until(formatDateTime(p.expiresAt, intl, theme.timeZone)),
            ],
            [t.common.notYou, copy.notYouBody],
          ]}
        />
      </Block>
      <LinkFallback url={p.url} />
    </Layout>
  );
}

EmailVerificationEmail.PreviewProps = {
  locale: "en",
  url: "https://shop.example/verify-email?token=abc",
  expiresAt: "2026-11-15T17:45:00.000Z",
} satisfies EmailVerificationEmailProps;
