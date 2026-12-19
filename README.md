# @topo-js/medusa-plugin-resend

[Resend](https://resend.com) emails for [Medusa](https://medusajs.com) 2.23+: a notification provider plus the transactional emails a store sends, ready to use.

- **Provider**: sends Medusa notifications through Resend's API, with React Email templates, Resend dashboard templates or ready-made HTML.
- **Default emails**: themeable [React Email](https://react.email) templates in English and Spanish, and subscribers that send them on Medusa's events.
- **Extensible**: each email is a workflow with a `setEmailData` hook to add or change the template's data; any template can be replaced, and any email turned off.

| Email (`template`)         | Sent on                                 | To                  | Links to                                     |
| -------------------------- | --------------------------------------- | ------------------- | -------------------------------------------- |
| `order-placed`             | `order.placed`                          | order email         | storefront order page                        |
| `order-shipped`            | `shipment.created`                      | order email         | carrier tracking, else the order page        |
| `order-delivered`          | `delivery.created`                      | order email         | order page, returns page                     |
| `order-canceled`           | `order.canceled`                        | order email         | storefront                                   |
| `order-refunded`           | `payment.refunded`                      | order email         | storefront order page                        |
| `order-transfer-requested` | `order.transfer_requested`              | order email         | storefront transfer page (accept or decline) |
| `password-reset`           | `auth.password_reset`                   | customer or user    | storefront reset page; dashboard's for users |
| `user-invite`              | `invite.created`, `invite.resent`       | invited admin user  | dashboard invite page                        |
| `email-verification`       | `auth.verification_requested` (`email`) | new account's email | storefront verification page                 |

`order-refunded` is sent once per refund (an order refunded in two parts gets two emails), with the amount, the running total after an earlier refund, and what the order's payments charged. Canceling a paid order in the admin refunds it, so the customer gets both the cancellation and the refund email.

The provider also has a default `abandoned-cart` template for the reminders of [@topo-js/medusa-plugin-abandoned-cart](https://github.com/topo-js/medusa-plugin-abandoned-cart): that plugin sends them, this one only renders them, so install both and there is nothing to register.

Orders with `no_notification`, and shipments or deliveries created with notifications off in the admin, send nothing.

## Install

```bash
npm install @topo-js/medusa-plugin-resend
```

Add the plugin (subscribers, workflows) and register its provider in the Notification Module for the `email` channel:

```ts
// medusa-config.ts
module.exports = defineConfig({
  // ...
  plugins: [
    {
      resolve: "@topo-js/medusa-plugin-resend",
      options: {
        storefrontUrl: process.env.STOREFRONT_URL, // e.g. "https://shop.example"
        locale: "es",
      },
    },
  ],
  modules: [
    {
      resolve: "@medusajs/medusa/notification",
      options: {
        providers: [
          {
            resolve: "@topo-js/medusa-plugin-resend/providers/resend",
            id: "resend",
            options: {
              channels: ["email"],
              apiKey: process.env.RESEND_API_KEY,
              from: process.env.RESEND_FROM, // e.g. "Shop <orders@shop.example>"
              theme: {
                logoUrl: "https://shop.example/email/logo.png",
                colors: { primary: "#24374e" },
              },
            },
          },
        ],
      },
    },
  ],
});
```

The plugin has no tables, so there is nothing to migrate. Only the provider (no `plugins` entry) is enough if you send all emails yourself.

## Plugin options

What the subscribers send. All optional.

| Option          | Default                                           | Description                                                                                                                |
| --------------- | ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `storefrontUrl` | `STOREFRONT_URL` env var, `http://localhost:8000` | Base of the storefront links.                                                                                              |
| `adminUrl`      | `<MEDUSA_BACKEND_URL>/app`                        | Base of the dashboard links (user invites, admin password resets).                                                         |
| `locale`        | `en`                                              | Locale of the emails (BCP 47). An order's own `locale` wins for order emails. The copy is Spanish for `es*`, else English. |
| `paths`         | see below                                         | Storefront paths; `:id` is the order id and `:token` the transfer token.                                                   |
| `emails`        | all on                                            | Per email (by template name): `false` turns it off, `{ bcc }` copies every email of that kind to an address.               |

| `paths` key         | Default                      | Used by                                              |
| ------------------- | ---------------------------- | ---------------------------------------------------- |
| `order`             | `/order/:id/confirmed`       | order emails (open to guests in the Next.js starter) |
| `orderTransfer`     | `/order/:id/transfer/:token` | `order-transfer-requested`                           |
| `resetPassword`     | `/reset-password`            | customer `password-reset`, with `?token=&email=`     |
| `emailVerification` | `/verify-email`              | `email-verification`, with `?token=`                 |
| `returns`           | none                         | `order-delivered`; no returns link when unset        |

```ts
{
  resolve: "@topo-js/medusa-plugin-resend",
  options: {
    storefrontUrl: "https://shop.example",
    locale: "es-ES",
    paths: { order: "/pedido/:id/confirmado", returns: "/devoluciones" },
    emails: {
      "order-placed": { bcc: "orders@shop.example" },
      "email-verification": false, // sent by your own subscriber
    },
  },
}
```

## Provider options

| Option             | Required | Description                                                                                                                                                                           |
| ------------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `channels`         | yes      | Notification Module option: the channels this provider sends. Use `["email"]`.                                                                                                        |
| `apiKey`           | yes      | Resend API key (`re_...`).                                                                                                                                                            |
| `from`             | yes      | Default sender, on a domain verified in Resend. A notification's `from` overrides it. Its name is the store name in the emails unless `theme.storeName` is set.                       |
| `replyTo`          | no       | Default reply-to address(es). `provider_data.reply_to` overrides it.                                                                                                                  |
| `theme`            | no       | Branding of the default templates, see below.                                                                                                                                         |
| `templates`        | no       | Your React Email templates by notification `template` name: `{ component, subject }`, where `subject` is a string or `(data) => string`. They win over the defaults of the same name. |
| `defaultTemplates` | no       | `false` stops rendering the default templates (their names then go to Resend dashboard templates). Default `true`.                                                                    |
| `apiUrl`           | no       | Base URL of the Resend API. Default `https://api.resend.com` (change it to point at a mock in tests).                                                                                 |

### Theme

```ts
theme: {
  storeName: "Shop",                              // default: the name in `from`
  logoUrl: "https://shop.example/logo-white.png", // PNG or JPEG on the primary color; the store name otherwise
  logoWidth: 140,
  fontFamily: '"Inter", Helvetica, Arial, sans-serif',
  supportEmail: "help@shop.example",
  footer: "Shop S.L. · Main Street 1, Madrid",
  timeZone: "Europe/Madrid",                      // dates in the emails; default UTC
  square: false,                                  // true: square corners on the card, buttons and photos
  colors: {
    primary: "#24374e",      // header band, buttons, progress
    primaryText: "#ffffff",
    heading: "#24374e",
    text: "#3a506a",
    muted: "#476181",
    background: "#eef3f7",   // page behind the card
    card: "#ffffff",
    highlight: "#e5f1f2",    // band under the header
    border: "#d4dee5",
    accent: "#16a34a",       // done steps, delivered
    danger: "#a8423d",       // canceled
  },
}
```

Your own templates get the same object as their `theme` prop.

## Customize the emails

### Add data with the `setEmailData` hook

Every email is a workflow (`sendOrderPlacedEmailWorkflow`, `sendOrderShippedEmailWorkflow`, `sendOrderDeliveredEmailWorkflow`, `sendOrderCanceledEmailWorkflow`, `sendOrderRefundedEmailWorkflow`, `sendOrderTransferRequestedEmailWorkflow`, `sendPasswordResetEmailWorkflow`, `sendUserInviteEmailWorkflow`, `sendEmailVerificationWorkflow`) with a `setEmailData` hook. The hook gets the resource (`order`, `fulfillment`, `invite`...) and the template's `data` (`null` when the email is skipped); what the handler returns is merged over `data`.

The default templates already show these optional props, filled only by a hook:

| Template          | Prop                               | Shows                                            |
| ----------------- | ---------------------------------- | ------------------------------------------------ |
| `order-placed`    | `delivery: { from, to }`           | estimated delivery window (ISO dates)            |
| `order-placed`    | `recommended: { title, items }`    | suggested products, linked by `href`             |
| `order-placed`    | `adjustments: [{ label, amount }]` | extra rows under the subtotal (e.g. a surcharge) |
| `order-shipped`   | `delivery: { from, to }`           | estimated delivery                               |
| `order-delivered` | `returns: { days, free }`          | return policy                                    |

```ts
// src/workflows/hooks/order-placed-email.ts
import { sendOrderPlacedEmailWorkflow } from "@topo-js/medusa-plugin-resend/workflows";
import { StepResponse } from "@medusajs/framework/workflows-sdk";

sendOrderPlacedEmailWorkflow.hooks.setEmailData(
  async ({ order, data }, { container }) => {
    if (!data) {
      return new StepResponse({});
    }

    return new StepResponse({
      delivery: { from: "2026-12-15T09:00:00Z", to: "2026-12-17T09:00:00Z" },
      recommended: {
        title: "Goes well with",
        items: [
          {
            title: "Serum",
            quantity: 1,
            total: 19.9,
            href: "https://shop.example/products/serum",
          },
        ],
      },
    });
  },
);
```

### Replace a template

Register your own component under the same name in the provider's `templates`. It gets the same `data` (types exported as `OrderPlacedEmailProps`, `OrderShippedEmailProps`... from `@topo-js/medusa-plugin-resend/providers/resend`) plus `theme`:

```tsx
// src/emails/order-placed.tsx
import { Body, Html, Text } from "@react-email/components";
import type { OrderPlacedEmailProps } from "@topo-js/medusa-plugin-resend/providers/resend";

export default function OrderPlaced({ displayId }: OrderPlacedEmailProps) {
  return (
    <Html>
      <Body>
        <Text>We have received your order #{displayId}.</Text>
      </Body>
    </Html>
  );
}
```

```ts
// medusa-config.ts, provider options
templates: {
  "order-placed": {
    component: OrderPlaced,
    subject: (p: OrderPlacedEmailProps) => `Order #${p.displayId} received`,
  },
},
```

### Send an email yourself

Turn the plugin's email off (`emails: { "order-shipped": false }`) and send from your own subscriber. Any other email works the same way: the provider renders the template registered under the notification's `template`.

```ts
await container.resolve(Modules.NOTIFICATION).createNotifications({
  to: order.email,
  channel: "email",
  template: "order-placed",
  data: { displayId: order.display_id /* ... */ },
  idempotency_key: `order-placed-${order.id}`,
  resource_id: order.id,
});
```

## How the provider builds an email

1. **`content`**: a notification with `content.html` and/or `content.text` is sent as is, with `content.subject`.
2. **React Email template**: the entry of `templates`, else the default template, named by the notification's `template`, rendered with `data` and `theme` as props (HTML and plain text). `content.subject`, if set, overrides the template's subject.
3. **Resend template**: otherwise, it sends the [Resend template](https://resend.com/docs/dashboard/templates/introduction) whose id or alias is the notification's `template`, with `data` as its variables. Publish the template in Resend; its subject and sender are used unless the notification sets them.

`data` is stored with the notification, so pass plain JSON (numbers, not BigNumber objects).

Other `@topo-js` plugins (back in stock, wishlist, dropshipping...) send their own notification templates: register a component for each of their names in `templates`, or publish a Resend template with that name. The abandoned cart plugin's `abandoned-cart` already has a default template.

### Provider data

A notification's `provider_data` passes these Resend fields through: `cc`, `bcc`, `reply_to`, `headers`, `tags`, `scheduled_at`, `topic_id`. `provider_data.idempotency_key` is sent as Resend's `Idempotency-Key` header (24 hours), so a retried send is not delivered twice. Other keys are ignored.

```ts
await notificationModuleService.createNotifications({
  to: order.email,
  channel: "email",
  template: "order-placed",
  data,
  provider_data: {
    bcc: "orders@shop.example",
    tags: [{ name: "type", value: "order_placed" }],
    idempotency_key: `order-placed-${order.id}`,
  },
});
```

### Attachments

The notification's `attachments` (Base64 `content`, `filename`, optional `content_type`) are sent as Resend attachments. An attachment with `disposition: "inline"` and an `id` gets that id as its `content_id`, for `<img src="cid:<id>">` in the HTML.

### Result

The Resend email id is saved as the notification's `external_id`. When Resend rejects an email, the provider logs Resend's message and throws, and the Notification Module marks the notification `failure`.

## Development

```bash
npm install
npm run build                       # medusa plugin:build, into .medusa/server
npm run lint
npm run typecheck
npm run test:unit
npm run test:integration:http       # needs Postgres and a build
```

The HTTP integration tests boot a bare Medusa app (`integration-tests/app/medusa-config.ts`) that loads the plugin from its build, so run `npm run build` first. Integration tests create their own database with `DB_HOST`, `DB_PORT`, `DB_USERNAME` and `DB_PASSWORD` (default `postgres` on `localhost:5432`).

To try it in a Medusa app while developing, run `npx medusa plugin:publish` here and `npx medusa plugin:add @topo-js/medusa-plugin-resend` in the app, then `npm run dev` here to rebuild on change.

## Release

```bash
npm version minor        # or patch / major
git push --follow-tags   # the Release workflow publishes the tag to npm
```

The workflow publishes with npm [Trusted Publishing](https://docs.npmjs.com/trusted-publishers), no token: the package's settings on npmjs.com trust this repository and `release.yml`.

## License

MIT
