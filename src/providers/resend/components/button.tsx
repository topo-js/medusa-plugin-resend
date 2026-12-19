import { Button as EmailButton } from "@react-email/components";
import type { ReactNode } from "react";
import { useEmailContext } from "./context";
import { radius } from "./theme";

/** Pill button in the theme's primary color. Inline, so several sit side by side and wrap on phones. */
export const Button = ({
  href,
  children,
  variant = "solid",
}: {
  href: string;
  children: ReactNode;
  variant?: "solid" | "outline";
}) => {
  const { theme } = useEmailContext();
  const { primary, primaryText, card } = theme.colors;

  return (
    <EmailButton
      href={href}
      style={{
        background: variant === "solid" ? primary : card,
        color: variant === "solid" ? primaryText : primary,
        border: `2px solid ${primary}`,
        borderRadius: radius(theme, 999),
        padding: "13px 24px",
        margin: "0 8px 10px 0",
        fontFamily: theme.fontFamily,
        fontSize: 15,
        fontWeight: 700,
      }}
    >
      {children}
    </EmailButton>
  );
};
