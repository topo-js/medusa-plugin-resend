import { en, type EmailMessages } from "./en";
import { es } from "./es";

export type { EmailMessages };

/** Languages the default templates are written in. */
export const EMAIL_LANGUAGES = { en, es } satisfies Record<
  string,
  EmailMessages
>;

export type EmailLanguage = keyof typeof EMAIL_LANGUAGES;

export const DEFAULT_EMAIL_LOCALE: EmailLanguage = "en";

/**
 * The copy for a BCP 47 locale ("es-ES" -> Spanish), English when the language is not one of
 * EMAIL_LANGUAGES. `intl` is the locale for number and date formatting.
 */
export const getEmailMessages = (locale?: string | null) => {
  const language = locale?.toLowerCase().split(/[-_]/)[0];
  const known = language && language in EMAIL_LANGUAGES;
  const lang = (known ? language : DEFAULT_EMAIL_LOCALE) as EmailLanguage;

  return {
    t: EMAIL_LANGUAGES[lang],
    lang,
    intl: known && locale ? locale.replace("_", "-") : lang,
  };
};
