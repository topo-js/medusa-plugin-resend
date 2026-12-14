import { createContext, useContext } from "react";
import { getEmailMessages } from "../i18n";
import type { EmailBaseProps } from "../types";
import { resolveTheme } from "./theme";

/** What every block of a default template needs: copy, locale and branding. */
export const createEmailContext = ({
  locale,
  theme,
  storeUrl,
}: EmailBaseProps) => ({
  ...getEmailMessages(locale),
  theme: resolveTheme(theme),
  storeUrl: storeUrl || undefined,
});

export type EmailContextValue = ReturnType<typeof createEmailContext>;

export const EmailContext = createContext<EmailContextValue>(
  createEmailContext({}),
);

export const useEmailContext = () => useContext(EmailContext);
