import { Button } from "../components/button";
import { createEmailContext } from "../components/context";
import { formatDateTime } from "../components/format";
import { Block, Facts, Hero, Layout, LinkFallback } from "../components/layout";
import type { UserInviteEmailProps } from "../types";

export const subject = (p: UserInviteEmailProps) => {
  const { t, theme } = createEmailContext(p);

  return t.userInvite.subject(theme.storeName);
};

export default function UserInviteEmail(p: UserInviteEmailProps) {
  const { t, theme, intl } = createEmailContext(p);
  const copy = t.userInvite;

  return (
    <Layout
      {...p}
      preview={copy.preview(theme.storeName)}
      label={copy.label}
      reason={copy.reason(p.email)}
    >
      <Hero
        eyebrow={copy.eyebrow}
        title={copy.title(theme.storeName)}
        lead={copy.lead(p.email)}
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
            [copy.notExpected, copy.notExpectedBody],
          ]}
        />
      </Block>
      <LinkFallback url={p.url} />
    </Layout>
  );
}

UserInviteEmail.PreviewProps = {
  locale: "en",
  email: "ana@example.com",
  url: "https://api.shop.example/app/invite?token=abc",
  expiresAt: "2026-11-15T17:45:00.000Z",
} satisfies UserInviteEmailProps;
