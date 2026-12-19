import { Column, Img, Link, Row, Section, Text } from "@react-email/components";
import type { EmailAddress, EmailItem } from "../types";
import { useEmailContext } from "./context";
import { money } from "./format";
import { useText } from "./layout";
import { radius } from "./theme";

/** The order's way home. Steps before `step` are done; `step` is where it is now. */
export const Progress = ({ step }: { step: 0 | 1 | 2 }) => {
  const { t, theme } = useEmailContext();
  const { colors } = theme;
  const steps = t.common.progress;

  return (
    <Row style={{ tableLayout: "fixed", marginBottom: 26 }}>
      {steps.map((label, i) => (
        <Column
          key={label}
          style={{
            width: "33.33%",
            verticalAlign: "top",
            paddingLeft: i ? 3 : 0,
            paddingRight: i < steps.length - 1 ? 3 : 0,
          }}
        >
          <div
            style={{
              height: 6,
              lineHeight: "6px",
              fontSize: 0,
              borderRadius: radius(theme, 3),
              background:
                i < step
                  ? colors.accent
                  : i === step
                    ? colors.primary
                    : colors.border,
            }}
          >
            &nbsp;
          </div>
          <Text
            style={{
              margin: "10px 0 0",
              fontSize: 13,
              lineHeight: "18px",
              fontWeight: 700,
              color: i <= step ? colors.heading : colors.muted,
            }}
          >
            {i <= step ? "✓ " : ""}
            {label}
          </Text>
        </Column>
      ))}
    </Row>
  );
};

/** Products with their photo; prices only when `currency` is given. */
export const ItemList = ({
  items,
  currency,
}: {
  items: EmailItem[];
  currency?: string;
}) => {
  const { t, theme, intl } = useEmailContext();
  const text = useText();
  const { colors } = theme;

  return (
    <>
      {items.map((item, i) => (
        <Row
          key={i}
          style={i ? { borderTop: `1px solid ${colors.border}` } : undefined}
        >
          <Column
            style={{ width: 88, padding: "12px 0", verticalAlign: "middle" }}
          >
            {/* A fixed tile, so photos of any shape line up and a blocked image keeps its place. */}
            <table
              role="presentation"
              cellPadding={0}
              cellSpacing={0}
              border={0}
            >
              <tbody>
                <tr>
                  <td
                    width={72}
                    height={72}
                    align="center"
                    valign="middle"
                    style={{
                      width: 72,
                      height: 72,
                      borderRadius: radius(theme, 10),
                      background: colors.background,
                    }}
                  >
                    {item.thumbnail && (
                      <Img
                        src={item.thumbnail}
                        width={64}
                        alt=""
                        style={{
                          margin: "0 auto",
                          borderRadius: radius(theme, 8),
                        }}
                      />
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
          </Column>
          <Column style={{ padding: "12px 0", verticalAlign: "middle" }}>
            <Text
              style={{
                margin: 0,
                fontSize: 15,
                lineHeight: "21px",
                fontWeight: 700,
                color: colors.heading,
              }}
            >
              {item.href ? (
                <Link href={item.href} style={{ color: colors.heading }}>
                  {item.title}
                </Link>
              ) : (
                item.title
              )}
            </Text>
            <Text style={{ ...text.small, marginTop: 2 }}>
              {item.href
                ? item.variant
                : [item.variant, t.common.quantity(item.quantity)]
                    .filter(Boolean)
                    .join(" · ")}
            </Text>
          </Column>
          {currency && item.total != null && (
            <Column
              align="right"
              style={{
                padding: "12px 0 12px 12px",
                verticalAlign: "middle",
                whiteSpace: "nowrap",
                fontSize: 15,
                fontWeight: 700,
                color: colors.heading,
              }}
            >
              {money(item.total, currency, intl)}
            </Column>
          )}
        </Row>
      ))}
    </>
  );
};

const Line = ({
  label,
  value,
  strong,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) => {
  const { theme } = useEmailContext();
  const { colors } = theme;
  const style = {
    padding: strong ? "14px 0 0" : "4px 0",
    fontSize: strong ? 17 : 15,
    lineHeight: "24px",
    fontWeight: strong ? 700 : 400,
    color: strong ? colors.heading : colors.text,
    borderTop: strong ? `1px solid ${colors.border}` : undefined,
  };

  return (
    <Row>
      <Column style={style}>{label}</Column>
      <Column
        align="right"
        style={{
          ...style,
          fontSize: strong ? 22 : 15,
          fontVariantNumeric: "tabular-nums",
          whiteSpace: "nowrap",
        }}
      >
        {value}
      </Column>
    </Row>
  );
};

export type OrderTotals = {
  currency: string;
  subtotal: number;
  adjustments?: { label: string; amount: number }[] | null;
  discount: number;
  shipping: number;
  taxTotal: number;
  total: number;
  taxIncluded: boolean;
};

/** The prices as listed, like the storefront's cart totals: the rows add up to the total. */
export const Totals = (totals: OrderTotals) => {
  const { t, theme, intl } = useEmailContext();
  const text = useText();
  const m = (v: number) => money(v, totals.currency, intl);

  return (
    <Section
      style={{
        marginTop: 6,
        paddingTop: 10,
        borderTop: `1px solid ${theme.colors.border}`,
      }}
    >
      <Line label={t.totals.subtotal} value={m(totals.subtotal)} />
      {(totals.adjustments ?? []).map((a) => (
        <Line key={a.label} label={a.label} value={m(a.amount)} />
      ))}
      {totals.discount > 0 && (
        <Line label={t.totals.discount} value={`−${m(totals.discount)}`} />
      )}
      <Line
        label={t.totals.shipping}
        value={totals.shipping ? m(totals.shipping) : t.totals.free}
      />
      {!totals.taxIncluded && (
        <Line label={t.totals.tax} value={m(totals.taxTotal)} />
      )}
      <Line label={t.totals.total} value={m(totals.total)} strong />
      {totals.taxIncluded && totals.taxTotal > 0 && (
        <Text style={{ ...text.small, marginTop: 2, textAlign: "right" }}>
          {t.totals.taxIncluded(m(totals.taxTotal))}
        </Text>
      )}
    </Section>
  );
};

/** Name and address lines. */
export const Address = ({ address }: { address: EmailAddress }) => (
  <>
    {address.name}
    {address.lines.map((line) => (
      <span key={line}>
        <br />
        {line}
      </span>
    ))}
  </>
);
