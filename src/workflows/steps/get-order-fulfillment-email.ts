import { ContainerRegistrationKeys } from "@medusajs/framework/utils";
import type { MedusaContainer } from "@medusajs/framework/types";
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk";
import {
  ResendEmailTemplates,
  type OrderDeliveredEmailProps,
  type OrderShippedEmailProps,
} from "../../providers/resend/types";
import { emailOptions, storefrontLink } from "../../utils/options";
import { getPluginOptions } from "../utils/plugin-options";
import type { EmailStepResult, SendEmailWorkflowInput } from "../types";
import {
  emailAddress,
  emailLocale,
  fulfillmentItems,
} from "../utils/order-emails";

const FULFILLMENT_FIELDS = [
  "id",
  "items.line_item_id",
  "items.title",
  "items.quantity",
  "labels.tracking_number",
  "labels.tracking_url",
  "labels.label_url",
  "order.id",
  "order.display_id",
  "order.email",
  "order.locale",
  "order.no_notification",
  "order.region_id",
  "order.items.id",
  "order.items.title",
  "order.items.product_title",
  "order.items.variant_title",
  "order.items.quantity",
  "order.items.thumbnail",
  "order.shipping_address.*",
];

type Kind = "shipped" | "delivered";

// Shipment and delivery emails: the fulfillment's parcel, with tracking when shipped.
const getFulfillmentEmail = async (
  container: MedusaContainer,
  input: SendEmailWorkflowInput,
  kind: Kind,
) => {
  const query = container.resolve(ContainerRegistrationKeys.QUERY);
  const options = await getPluginOptions(container);

  const {
    data: [fulfillment],
  } = await query.graph({
    entity: "fulfillment",
    fields: FULFILLMENT_FIELDS,
    filters: { id: input.id },
  });

  const order = fulfillment?.order;
  if (!order?.email || order.no_notification) {
    return { resource: fulfillment ?? null, email: null };
  }

  const template =
    kind === "shipped"
      ? ResendEmailTemplates.ORDER_SHIPPED
      : ResendEmailTemplates.ORDER_DELIVERED;

  const base = {
    locale: emailLocale(order.locale, options.locale),
    storeUrl: options.storefrontUrl,
    displayId: order.display_id ?? "",
    orderUrl: storefrontLink(options, options.paths.order, { id: order.id }),
    firstName: order.shipping_address?.first_name,
    items: fulfillmentItems(order.items, fulfillment.items),
  };

  const data: OrderShippedEmailProps | OrderDeliveredEmailProps =
    kind === "shipped"
      ? {
          ...base,
          tracking: (fulfillment.labels ?? []).flatMap((l) =>
            l?.tracking_number
              ? [{ number: l.tracking_number, url: l.tracking_url || null }]
              : [],
          ),
          address: emailAddress(order.shipping_address),
        }
      : {
          ...base,
          returnsUrl: options.paths.returns
            ? storefrontLink(options, options.paths.returns, { id: order.id })
            : null,
        };

  const { bcc } = emailOptions(options, template);

  return {
    resource: fulfillment,
    email: {
      to: order.email,
      channel: "email" as const,
      template,
      data,
      trigger_type:
        kind === "shipped" ? "shipment.created" : "delivery.created",
      resource_id: order.id,
      resource_type: "order",
      idempotency_key: `${template}-${fulfillment.id}`,
      ...(bcc ? { provider_data: { bcc } } : {}),
    },
  };
};

export type FulfillmentEmailResource = Awaited<
  ReturnType<typeof getFulfillmentEmail>
>["resource"];

export const getOrderShippedEmailStepId = "get-order-shipped-email";

export const getOrderShippedEmailStep = createStep(
  getOrderShippedEmailStepId,
  async (input: SendEmailWorkflowInput, { container }) =>
    new StepResponse<EmailStepResult<FulfillmentEmailResource>>(
      await getFulfillmentEmail(container, input, "shipped"),
    ),
);

export const getOrderDeliveredEmailStepId = "get-order-delivered-email";

export const getOrderDeliveredEmailStep = createStep(
  getOrderDeliveredEmailStepId,
  async (input: SendEmailWorkflowInput, { container }) =>
    new StepResponse<EmailStepResult<FulfillmentEmailResource>>(
      await getFulfillmentEmail(container, input, "delivered"),
    ),
);
