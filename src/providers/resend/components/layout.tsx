import {
  Body,
  Column,
  Container,
  Head,
  Heading,
  Html,
  Img,
  Link,
  Preview,
  Row,
  Section,
  Text,
} from "@react-email/components";
import type { CSSProperties, ReactNode } from "react";
import type { EmailBaseProps } from "../types";
import { createEmailContext, EmailContext, useEmailContext } from "./context";
import { radius } from "./theme";

// Read by the mail apps that support <style> (Apple Mail, Gmail...); every other style is inline.
const css = `
:root { color-scheme: light; supported-color-schemes: light; }
a[x-apple-data-detectors] { color: inherit !important; text-decoration: none !important; }
@media only screen and (max-width: 520px) {
  .px { padding-left: 22px !important; padding-right: 22px !important; }
  .h1 { font-size: 26px !important; line-height: 32px !important; }
  .stack { display: block !important; width: 100% !important; box-sizing: border-box !important; }
  .fact-label { padding: 14px 18px 2px !important; }
  .fact-value { padding: 0 18px 14px !important; }
}`;

export const useText = () => {
  const { theme } = useEmailContext();

  return {
    body: {
      margin: 0,
      fontSize: 16,
      lineHeight: "26px",
      color: theme.colors.text,
    },
    small: {
      margin: 0,
      fontSize: 13,
      lineHeight: "20px",
      color: theme.colors.muted,
    },
    eyebrow: {
      margin: 0,
      fontSize: 12,
      lineHeight: "16px",
      fontWeight: 700,
      letterSpacing: "1.2px",
      textTransform: "uppercase" as const,
      color: theme.colors.muted,
    },
    link: {
      color: theme.colors.primary,
      fontWeight: 700,
      textDecoration: "underline",
    },
  };
};

/** A full-width row whose cell carries the padding: Outlook ignores padding on tables. */
export const Block = ({
  children,
  style,
}: {
  children: ReactNode;
  style?: CSSProperties;
}) => (
  <Row>
    <Column className="px" style={{ padding: "0 40px", ...style }}>
      {children}
    </Column>
  </Row>
);

type LayoutProps = EmailBaseProps & {
  preview: string;
  /** What the email is about, top right of the header ("Your order"). */
  label: string;
  /** Why the reader gets this email, in the footer. */
  reason: string;
  children: ReactNode;
};

/** Card on a tinted page: header with the logo, the email's blocks, sign-off and footer. */
export const Layout = ({
  preview,
  label,
  reason,
  children,
  ...base
}: LayoutProps) => {
  const context = createEmailContext(base);
  const { theme, t, lang, storeUrl } = context;
  const { colors } = theme;

  const logo = theme.logoUrl ? (
    <Img
      src={theme.logoUrl}
      width={theme.logoWidth}
      alt={theme.storeName}
      // Styles the alt text for mail apps that block images.
      style={{ color: colors.primaryText, fontSize: 18, fontWeight: 700 }}
    />
  ) : (
    <Text
      style={{
        margin: 0,
        fontSize: 20,
        lineHeight: "28px",
        fontWeight: 700,
        color: colors.primaryText,
      }}
    >
      {theme.storeName}
    </Text>
  );

  const small = {
    margin: "0 0 8px",
    fontSize: 12,
    lineHeight: "18px",
    color: colors.muted,
  };

  return (
    <EmailContext.Provider value={context}>
      <Html lang={lang} dir="ltr">
        <Head>
          <meta name="color-scheme" content="light" />
          <meta name="supported-color-schemes" content="light" />
          <style>{css}</style>
        </Head>
        <Preview>{preview}</Preview>
        <Body
          style={{
            margin: 0,
            padding: 0,
            background: colors.background,
            fontFamily: theme.fontFamily,
            color: colors.text,
          }}
        >
          <Container style={{ maxWidth: 624 }}>
            <Row>
              <Column style={{ padding: "32px 12px 40px" }}>
                <Section
                  style={{
                    background: colors.card,
                    borderRadius: radius(theme, 16),
                  }}
                >
                  <Row>
                    <Column
                      className="px"
                      style={{
                        background: colors.primary,
                        borderRadius: radius(theme, "16px 16px 0 0"),
                        padding: "22px 40px",
                      }}
                    >
                      <Row>
                        <Column>
                          {storeUrl ? (
                            <Link href={storeUrl}>{logo}</Link>
                          ) : (
                            logo
                          )}
                        </Column>
                        <Column align="right">
                          <Text
                            style={{
                              margin: 0,
                              fontSize: 12,
                              fontWeight: 700,
                              letterSpacing: "1.2px",
                              textTransform: "uppercase",
                              color: colors.primaryText,
                            }}
                          >
                            {label}
                          </Text>
                        </Column>
                      </Row>
                    </Column>
                  </Row>
                  {children}
                  <Block style={{ padding: "36px 40px 40px" }}>
                    <Text
                      style={{
                        margin: 0,
                        fontSize: 16,
                        lineHeight: "26px",
                        color: colors.text,
                      }}
                    >
                      {t.common.signOff}
                      <br />
                      <strong style={{ color: colors.heading }}>
                        {t.common.team(theme.storeName)}
                      </strong>
                    </Text>
                  </Block>
                </Section>
                <Block style={{ padding: "28px 28px 0", textAlign: "center" }}>
                  {theme.supportEmail && (
                    <Text style={small}>
                      {t.common.contact}{" "}
                      <Link
                        href={`mailto:${theme.supportEmail}`}
                        style={{
                          color: colors.muted,
                          textDecoration: "underline",
                        }}
                      >
                        {theme.supportEmail}
                      </Link>
                    </Text>
                  )}
                  {theme.footer && <Text style={small}>{theme.footer}</Text>}
                  <Text style={small}>{reason}</Text>
                </Block>
              </Column>
            </Row>
          </Container>
        </Body>
      </Html>
    </EmailContext.Provider>
  );
};

type HeroProps = {
  eyebrow: ReactNode;
  eyebrowColor?: string;
  title: string;
  lead?: ReactNode;
  /** Progress bar, buttons. */
  children?: ReactNode;
};

/** The tinted band under the header: what happened, in one look. */
export const Hero = ({
  eyebrow,
  eyebrowColor,
  title,
  lead,
  children,
}: HeroProps) => {
  const { theme } = useEmailContext();
  const text = useText();

  return (
    <Block
      style={{ background: theme.colors.highlight, padding: "36px 40px 30px" }}
    >
      <Text
        style={{
          ...text.eyebrow,
          color: eyebrowColor ?? text.eyebrow.color,
          margin: "0 0 8px",
        }}
      >
        {eyebrow}
      </Text>
      <Heading
        as="h1"
        className="h1"
        style={{
          margin: 0,
          fontSize: 30,
          lineHeight: "36px",
          fontWeight: 700,
          letterSpacing: "-0.5px",
          color: theme.colors.heading,
        }}
      >
        {title}
      </Heading>
      {lead && (
        <Text
          style={{
            ...text.body,
            margin: "14px 0 0",
            fontSize: 17,
            lineHeight: "27px",
          }}
        >
          {lead}
        </Text>
      )}
      {children && <Section style={{ marginTop: 26 }}>{children}</Section>}
    </Block>
  );
};

// Falsy entries ("" included, from `text && [...]`) are skipped.
type Skipped = false | null | undefined | "" | 0;

export type SectionDef = [title: string, body: ReactNode] | Skipped;

/** Titled sections, numbered when there is more than one. Falsy entries are skipped. */
export const Sections = ({ sections }: { sections: SectionDef[] }) => {
  const { theme } = useEmailContext();
  const list = sections.filter((s): s is [string, ReactNode] => !!s);

  return list.map(([title, body], i) => (
    <Block key={title} style={{ padding: "36px 40px 0" }}>
      <Row>
        {list.length > 1 && (
          <Column style={{ width: 38, verticalAlign: "top" }}>
            <div
              style={{
                width: 26,
                height: 26,
                lineHeight: "26px",
                borderRadius: radius(theme, 13),
                background: theme.colors.primary,
                color: theme.colors.primaryText,
                fontSize: 13,
                fontWeight: 700,
                textAlign: "center",
              }}
            >
              {i + 1}
            </div>
          </Column>
        )}
        <Column style={{ verticalAlign: "top" }}>
          <Heading
            as="h2"
            style={{
              margin: 0,
              fontSize: 19,
              lineHeight: "26px",
              fontWeight: 700,
              color: theme.colors.heading,
            }}
          >
            {title}
          </Heading>
        </Column>
      </Row>
      <Section style={{ marginTop: 14 }}>{body}</Section>
    </Block>
  ));
};

export type FactDef = [label: string, value: ReactNode] | Skipped;

/** A bordered table of label/value rows. Falsy rows are skipped. */
export const Facts = ({ rows }: { rows: FactDef[] }) => {
  const { theme } = useEmailContext();
  const text = useText();

  return (
    <Section
      style={{
        borderCollapse: "separate",
        border: `1px solid ${theme.colors.border}`,
        borderRadius: radius(theme, 12),
      }}
    >
      {rows
        .filter((r): r is [string, ReactNode] => !!r)
        .map(([label, value], i) => (
          <Row
            key={label}
            style={
              i ? { borderTop: `1px solid ${theme.colors.border}` } : undefined
            }
          >
            <Column
              className="stack fact-label"
              style={{
                width: 150,
                padding: "15px 0 15px 18px",
                verticalAlign: "top",
              }}
            >
              <Text
                style={{ ...text.eyebrow, fontSize: 11, lineHeight: "22px" }}
              >
                {label}
              </Text>
            </Column>
            <Column
              className="stack fact-value"
              style={{ padding: "15px 18px 15px 12px", verticalAlign: "top" }}
            >
              <Text
                style={{
                  margin: 0,
                  fontSize: 15,
                  lineHeight: "22px",
                  fontWeight: 700,
                  color: theme.colors.heading,
                }}
              >
                {value}
              </Text>
            </Column>
          </Row>
        ))}
    </Section>
  );
};

/** Small print with a rule in the primary color. */
export const Note = ({ children }: { children: ReactNode }) => {
  const { theme } = useEmailContext();
  const text = useText();

  return (
    <Block style={{ padding: "32px 40px 0" }}>
      <Text
        style={{
          ...text.small,
          paddingLeft: 14,
          borderLeft: `3px solid ${theme.colors.primary}`,
        }}
      >
        {children}
      </Text>
    </Block>
  );
};

/** The button's link written out, for mail apps that break buttons. */
export const LinkFallback = ({ url }: { url: string }) => {
  const { t, theme } = useEmailContext();
  const text = useText();

  return (
    <Block style={{ padding: "24px 40px 0" }}>
      <Text style={text.small}>
        {t.common.linkFallback}
        <br />
        <Link
          href={url}
          style={{ color: theme.colors.primary, wordBreak: "break-all" }}
        >
          {url}
        </Link>
      </Text>
    </Block>
  );
};
