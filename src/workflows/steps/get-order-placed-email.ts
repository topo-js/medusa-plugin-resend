import { ContainerRegistrationKeys } from "@medusajs/framework/utils";
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk";
import {
  ResendEmailTemplates,
  type OrderPlacedEmailProps,
} from "../../providers/resend/types";
import { emailOptions, storefrontLink } from "../../utils/options";
import { getPluginOptions } from "../utils/plugin-options";
import type { EmailStepResult, SendEmailWorkflowInput } from "../types";
import { emailAddress, emailLocale, orderTotals } from "../utils/order-emails";

export const ORDER_EMAIL_FIELDS = [
  "id",
  "display_id",
  "email",
  "locale",
  "no_notification",
  "created_at",
  "region_id",
  "customer_id",
  "currency_code",
  "total",
  "tax_total",
  "item_subtotal",
  "original_item_total",
  "discount_total",
  "discount_tax_total",
  "shipping_subtotal",
  "original_shipping_total",
  "items.id",
  "items.title",
  "items.product_id",
  "items.product_title",
  "items.product_handle",
  "items.variant_id",
  "items.variant_title",
  "items.quantity",
  "items.unit_price",
  "items.subtotal",
  "items.thumbnail",
  "items.is_tax_inclusive",
  "items.metadata",
  "shipping_address.*",
  "shipping_methods.name",
];

export const getOrderPlacedEmailStepId = "get-order-placed-email";

// The order confirmation for the order's email, unless the order asks for no notifications.
export const getOrderPlacedEmailStep = createStep(
  getOrderPlacedEmailStepId,
  async (input: SendEmailWorkflowInput, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY);
    const options = await getPluginOptions(container);

    const {
      data: [order],
    } = await query.graph({
      entity: "order",
      fields: ORDER_EMAIL_FIELDS,
      filters: { id: input.id },
    });

    if (!order?.email || order.no_notification) {
      return new StepResponse<EmailStepResult<typeof order>>({
        resource: order ?? null,
        email: null,
      });
    }

    const data: OrderPlacedEmailProps = {
      locale: emailLocale(order.locale, options.locale),
      storeUrl: options.storefrontUrl,
      displayId: order.display_id ?? "",
      orderUrl: storefrontLink(options, options.paths.order, { id: order.id }),
      placedAt: new Date(order.created_at).toISOString(),
      firstName: order.shipping_address?.first_name,
      ...orderTotals(order as Parameters<typeof orderTotals>[0]),
      shippingMethod: order.shipping_methods?.[0]?.name ?? null,
      address: emailAddress(order.shipping_address),
    };

    const { bcc } = emailOptions(options, ResendEmailTemplates.ORDER_PLACED);

    return new StepResponse<EmailStepResult<typeof order>>({
      resource: order,
      email: {
        to: order.email,
        channel: "email",
        template: ResendEmailTemplates.ORDER_PLACED,
        data,
        trigger_type: "order.placed",
        resource_id: order.id,
        resource_type: "order",
        idempotency_key: `order-placed-${order.id}`,
        ...(bcc ? { provider_data: { bcc } } : {}),
      },
    });
  },
);
