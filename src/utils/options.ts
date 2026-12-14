import type { ResendEmailTemplateName } from "../providers/resend/types";

/** Options of the plugin's `plugins` entry: what the subscribers and workflows send. */
export type ResendPluginOptions = {
  /** Storefront base URL. Default: the `STOREFRONT_URL` env var, else `http://localhost:8000`. */
  storefrontUrl?: string;
  /** Admin dashboard base URL. Default: `<MEDUSA_BACKEND_URL>/app`, else `http://localhost:9000/app`. */
  adminUrl?: string;
  /** Locale of the emails when the order has none (BCP 47, e.g. `es-ES`). Default `en`. */
  locale?: string;
  /** Storefront paths the emails link to. `:id` is the order id, `:token` the transfer token. */
  paths?: {
    /** Order page, open to guests too. Default `/order/:id/confirmed`. */
    order?: string;
    /** Accept or decline an order transfer. Default `/order/:id/transfer/:token`. */
    orderTransfer?: string;
    /** Customer password reset; gets `?token=&email=`. Default `/reset-password`. */
    resetPassword?: string;
    /** Email verification; gets `?token=`. Default `/verify-email`. */
    emailVerification?: string;
    /** Returns help page, linked from the delivered email. None by default. */
    returns?: string;
  };
  /**
   * Turn each email off (`false`) or set it up. All are on by default. Turn one off to send
   * that email from your own subscriber.
   */
  emails?: Partial<Record<ResendEmailTemplateName, boolean | EmailOptions>>;
};

export type EmailOptions = {
  /** Blind copy of every email of this kind, e.g. the shop's inbox for new orders. */
  bcc?: string | string[];
};

export const DEFAULT_PATHS = {
  order: "/order/:id/confirmed",
  orderTransfer: "/order/:id/transfer/:token",
  resetPassword: "/reset-password",
  emailVerification: "/verify-email",
};

const trimSlash = (url: string) => url.replace(/\/+$/, "");

export const resolvePluginOptions = (options: ResendPluginOptions = {}) => {
  const backendUrl = trimSlash(
    process.env.MEDUSA_BACKEND_URL || "http://localhost:9000",
  );

  return {
    storefrontUrl: trimSlash(
      options.storefrontUrl ||
        process.env.STOREFRONT_URL ||
        "http://localhost:8000",
    ),
    adminUrl: trimSlash(options.adminUrl || `${backendUrl}/app`),
    locale: options.locale || "en",
    paths: { ...DEFAULT_PATHS, ...options.paths },
    emails: options.emails ?? {},
  };
};

export type ResolvedResendPluginOptions = ReturnType<
  typeof resolvePluginOptions
>;

/** Whether the plugin sends this email (on unless set to `false`). */
export const isEmailEnabled = (
  options: Pick<ResendPluginOptions, "emails"> | undefined,
  name: ResendEmailTemplateName,
) => options?.emails?.[name] !== false;

export const emailOptions = (
  options: ResolvedResendPluginOptions,
  name: ResendEmailTemplateName,
): EmailOptions => {
  const value = options.emails[name];

  return typeof value === "object" ? value : {};
};

/** A storefront URL from a path with `:param` placeholders. */
export const storefrontLink = (
  options: ResolvedResendPluginOptions,
  path: string,
  params: Record<string, string> = {},
  query?: Record<string, string>,
) => {
  const filled = path.replace(/:([a-z_]+)/gi, (match, key: string) =>
    key in params ? encodeURIComponent(params[key]) : match,
  );

  return withQuery(
    `${options.storefrontUrl}${filled.startsWith("/") ? "" : "/"}${filled}`,
    query,
  );
};

export const withQuery = (url: string, query?: Record<string, string>) => {
  if (!query) {
    return url;
  }

  const search = new URLSearchParams(query).toString();

  return `${url}${url.includes("?") ? "&" : "?"}${search}`;
};
