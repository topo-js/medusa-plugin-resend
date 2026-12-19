import type { ComponentType } from "react";

/**
 * A React Email template: the component the provider renders with the notification's `data` as
 * props, and the subject line.
 */
// Templates take their own props; `any` lets a map hold templates of different props.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ResendEmailTemplate<Props = any> = {
  component: ComponentType<Props>;
  /** The subject, or a function that builds it from the notification's `data`. */
  subject: string | ((props: Props) => string);
};

export type ResendOptions = {
  /** Resend API key (`re_...`). */
  apiKey: string;
  /** Default sender, e.g. `Shop <orders@shop.example>`. A notification's `from` overrides it. */
  from: string;
  /** Default reply-to address(es). A notification's `provider_data.reply_to` overrides it. */
  replyTo?: string | string[];
  /**
   * React Email templates by notification `template` name. A notification whose template is not
   * here is sent with the Resend template of that id or alias (dashboard templates).
   */
  templates?: Record<string, ResendEmailTemplate>;
  /** Base URL of the Resend API. Defaults to `https://api.resend.com`. */
  apiUrl?: string;
  /** Branding of the plugin's default templates (and passed to yours as the `theme` prop). */
  theme?: ResendTheme;
  /**
   * Render the plugin's default templates (`ResendEmailTemplates`) for the notifications that
   * name them. Default `true`. Entries in `templates` always win over the defaults.
   */
  defaultTemplates?: boolean;
};

/** Branding of the default templates. Every field is optional. */
export type ResendTheme = {
  /** Shown in the header (when there is no logo), sign-off and copy. Defaults to the `from` option's name. */
  storeName?: string;
  /** Absolute URL of a PNG or JPEG logo for the header (mail apps drop SVG). */
  logoUrl?: string;
  /** Logo width in pixels. Default 120. */
  logoWidth?: number;
  fontFamily?: string;
  /** Small print under the card: address, legal details... */
  footer?: string;
  /** Contact address shown in the footer. */
  supportEmail?: string;
  /** IANA time zone for dates in the emails. Default `UTC`. */
  timeZone?: string;
  /** Square corners on the card, buttons and photos, for boxy brands. Default `false` (rounded). */
  square?: boolean;
  colors?: {
    /** Buttons, header band and progress bar. */
    primary?: string;
    /** Text on `primary`. */
    primaryText?: string;
    heading?: string;
    text?: string;
    muted?: string;
    /** Page behind the card. */
    background?: string;
    card?: string;
    /** Band under the header. */
    highlight?: string;
    border?: string;
    /** Done steps and good news. */
    accent?: string;
    /** Canceled orders. */
    danger?: string;
  };
};

/**
 * Optional `provider_data` of a notification, passed to Resend as is
 * (https://resend.com/docs/api-reference/emails/send-email).
 */
export type ResendProviderData = {
  cc?: string | string[];
  bcc?: string | string[];
  reply_to?: string | string[];
  headers?: Record<string, string>;
  tags?: { name: string; value: string }[];
  scheduled_at?: string;
  topic_id?: string;
  /** Sent as Resend's `Idempotency-Key` header, so a retried send is not delivered twice. */
  idempotency_key?: string;
};

/** The body of Resend's `POST /emails`. */
export type ResendSendEmailBody = {
  from: string;
  to: string[];
  subject?: string;
  html?: string;
  text?: string;
  template?: { id: string; variables?: Record<string, unknown> };
  attachments?: {
    content: string;
    filename: string;
    content_type?: string;
    content_id?: string;
  }[];
} & Omit<ResendProviderData, "idempotency_key">;

/** The notification `template` names of the plugin's default templates. */
export const ResendEmailTemplates = {
  ORDER_PLACED: "order-placed",
  ORDER_SHIPPED: "order-shipped",
  ORDER_DELIVERED: "order-delivered",
  ORDER_CANCELED: "order-canceled",
  ORDER_TRANSFER_REQUESTED: "order-transfer-requested",
  PASSWORD_RESET: "password-reset",
  USER_INVITE: "user-invite",
  EMAIL_VERIFICATION: "email-verification",
  ORDER_REFUNDED: "order-refunded",
  /** Sent by @topo-js/medusa-plugin-abandoned-cart, not by this plugin. */
  ABANDONED_CART: "abandoned-cart",
} as const;

export type ResendEmailTemplateName =
  (typeof ResendEmailTemplates)[keyof typeof ResendEmailTemplates];

/**
 * Props every default template takes besides its own data. The workflows set `locale` (the
 * order's, else the plugin's `locale` option); the provider adds `theme`.
 */
export type EmailBaseProps = {
  /** BCP 47 locale; the copy is English unless its language is Spanish. */
  locale?: string | null;
  /** Storefront home, linked from the header. */
  storeUrl?: string | null;
  theme?: ResendTheme;
};

/** An order line as the emails show it. */
export type EmailItem = {
  title: string;
  variant?: string | null;
  quantity: number;
  thumbnail?: string | null;
  /** Line total as listed (unit price × quantity); left out where prices are not shown. */
  total?: number | null;
  /** Product page; shown for suggested products instead of the quantity. */
  href?: string | null;
};

export type EmailAddress = { name: string; lines: string[] };

/** ISO dates of an estimated delivery window. */
export type EmailDeliveryWindow = { from: string; to: string };

export type OrderPlacedEmailProps = EmailBaseProps & {
  displayId: number | string;
  orderUrl: string;
  /** ISO date */
  placedAt: string;
  firstName?: string | null;
  currency: string;
  items: EmailItem[];
  subtotal: number;
  /** Extra rows under the subtotal, such as a payment surcharge. */
  adjustments?: { label: string; amount: number }[] | null;
  discount: number;
  shipping: number;
  taxTotal: number;
  total: number;
  /** Prices include tax: no tax row, an "includes tax" line under the total instead. */
  taxIncluded: boolean;
  shippingMethod?: string | null;
  delivery?: EmailDeliveryWindow | null;
  address?: EmailAddress | null;
  /** Suggested products with the block's title (set it from the `setEmailData` hook). */
  recommended?: { title: string; items: EmailItem[] } | null;
};

export type OrderShippedEmailProps = EmailBaseProps & {
  displayId: number | string;
  orderUrl: string;
  firstName?: string | null;
  /** What is in this parcel. */
  items: EmailItem[];
  tracking: { number: string; url?: string | null }[];
  delivery?: EmailDeliveryWindow | null;
  address?: EmailAddress | null;
};

export type OrderDeliveredEmailProps = EmailBaseProps & {
  displayId: number | string;
  orderUrl: string;
  firstName?: string | null;
  items: EmailItem[];
  /** Return policy, from the `setEmailData` hook. */
  returns?: { days: number; free: boolean } | null;
  /** Page that explains returns. */
  returnsUrl?: string | null;
};

export type OrderCanceledEmailProps = EmailBaseProps & {
  displayId: number | string;
  firstName?: string | null;
  /** The whole order. */
  items: EmailItem[];
};

export type OrderTransferRequestedEmailProps = EmailBaseProps & {
  displayId: number | string;
  /** Storefront page that accepts or declines the transfer. */
  url: string;
};

export type PasswordResetEmailProps = EmailBaseProps & {
  email: string;
  url: string;
  /** How long the link works. */
  expiresInMinutes?: number | null;
};

export type UserInviteEmailProps = EmailBaseProps & {
  email: string;
  url: string;
  /** ISO date the invite stops working. */
  expiresAt?: string | null;
};

export type EmailVerificationEmailProps = EmailBaseProps & {
  url: string;
  /** ISO date the link stops working. */
  expiresAt?: string | null;
};

export type OrderRefundedEmailProps = EmailBaseProps & {
  displayId: number | string;
  orderUrl: string;
  firstName?: string | null;
  currency: string;
  /** This refund. */
  amount: number;
  /** Every refund of the order so far, this one included. */
  refundedTotal: number;
  /** What the order's payments charged. */
  paidTotal: number;
};

/** The `data` of @topo-js/medusa-plugin-abandoned-cart's reminders (the fields the template reads). */
export type AbandonedCartEmailProps = EmailBaseProps & {
  first_name?: string | null;
  currency_code: string;
  recovery_url: string;
  items: {
    title?: string | null;
    product_title?: string | null;
    variant_title?: string | null;
    thumbnail?: string | null;
    quantity: number;
    total?: number | null;
  }[];
  /** The items' total, tax included. */
  item_total?: number | null;
  /** 1 of 3, 2 of 3... The last one says so. */
  reminder: { number: number; count: number };
};
