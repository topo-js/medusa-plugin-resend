import type { EmailNotification } from "../types";

// Pure helpers the send-email workflows use around their `setEmailData` hook.

/** The template props the hook receives; null when the email is skipped. */
export const emailData = ({ email }: { email: EmailNotification | null }) =>
  email?.data ?? null;

/** The notification with the props the hook returned merged over the plugin's. */
export const withEmailData = ({
  email,
  result,
}: {
  email: EmailNotification | null;
  result?: unknown;
}): EmailNotification | null =>
  email && {
    ...email,
    data: {
      ...email.data,
      ...(result && typeof result === "object" ? result : {}),
    },
  };
