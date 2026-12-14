import { Button } from "../components/button";
import { createEmailContext } from "../components/context";
import {
  Block,
  Facts,
  Hero,
  Layout,
  LinkFallback,
  Note,
} from "../components/layout";
import type { PasswordResetEmailProps } from "../types";

export const subject = (p: PasswordResetEmailProps) =>
  createEmailContext(p).t.passwordReset.subject;

export default function PasswordResetEmail(p: PasswordResetEmailProps) {
  const { t } = createEmailContext(p);
  const copy = t.passwordReset;

  return (
    <Layout
      {...p}
      preview={copy.preview}
      label={t.common.yourAccount}
      reason={copy.reason(p.email)}
    >
      <Hero eyebrow={copy.eyebrow} title={copy.title} lead={copy.lead(p.email)}>
        <Button href={p.url}>{copy.button}</Button>
      </Hero>
      <Block style={{ padding: "36px 40px 0" }}>
        <Facts
          rows={[
            !!p.expiresInMinutes && [
              t.common.validity,
              copy.minutes(p.expiresInMinutes),
            ],
            [copy.use, copy.once],
            [t.common.notYou, copy.notYouBody],
          ]}
        />
      </Block>
      <LinkFallback url={p.url} />
      <Note>{copy.note}</Note>
    </Layout>
  );
}

PasswordResetEmail.PreviewProps = {
  locale: "en",
  email: "ana@example.com",
  url: "https://shop.example/reset-password?token=abc&email=ana%40example.com",
  expiresInMinutes: 15,
} satisfies PasswordResetEmailProps;
