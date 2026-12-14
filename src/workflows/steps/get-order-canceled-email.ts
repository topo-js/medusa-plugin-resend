import { ContainerRegistrationKeys } from "@medusajs/framework/utils";
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk";
import {
  ResendEmailTemplates,
  type OrderCanceledEmailProps,
} from "../../providers/resend/types";
import { emailOptions } from "../../utils/options";
import { getPluginOptions } from "../utils/plugin-options";
import type { EmailStepResult, SendEmailWorkflowInput } from "../types";
import { emailItem, emailLocale } from "../utils/order-emails";

export const getOrderCanceledEmailStepId = "get-order-canceled-email";

export const getOrderCanceledEmailStep = createStep(
  getOrderCanceledEmailStepId,
  async (input: SendEmailWorkflowInput, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY);
    const options = await getPluginOptions(container);

    const {
      data: [order],
    } = await query.graph({
      entity: "order",
      fields: [
        "id",
        "display_id",
        "email",
        "locale",
        "no_notification",
        "region_id",
        "items.id",
        "items.title",
        "items.product_title",
        "items.variant_title",
        "items.quantity",
        "items.thumbnail",
        "shipping_address.first_name",
      ],
      filters: { id: input.id },
    });

    if (!order?.email || order.no_notification) {
      return new StepResponse<EmailStepResult<typeof order>>({
        resource: order ?? null,
        email: null,
      });
    }

    const data: OrderCanceledEmailProps = {
      locale: emailLocale(order.locale, options.locale),
      storeUrl: options.storefrontUrl,
      displayId: order.display_id ?? "",
      firstName: order.shipping_address?.first_name,
      items: (order.items ?? []).flatMap((i) => (i ? [emailItem(i)] : [])),
    };

    const { bcc } = emailOptions(options, ResendEmailTemplates.ORDER_CANCELED);

    return new StepResponse<EmailStepResult<typeof order>>({
      resource: order,
      email: {
        to: order.email,
        channel: "email",
        template: ResendEmailTemplates.ORDER_CANCELED,
        data,
        trigger_type: "order.canceled",
        resource_id: order.id,
        resource_type: "order",
        idempotency_key: `order-canceled-${order.id}`,
        ...(bcc ? { provider_data: { bcc } } : {}),
      },
    });
  },
);
