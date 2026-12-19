import { ContainerRegistrationKeys } from "@medusajs/framework/utils";
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk";
import {
  ResendEmailTemplates,
  type OrderRefundedEmailProps,
} from "../../providers/resend/types";
import { emailOptions, storefrontLink } from "../../utils/options";
import { getPluginOptions } from "../utils/plugin-options";
import type { EmailStepResult, SendEmailWorkflowInput } from "../types";
import { emailLocale, refundAmounts } from "../utils/order-emails";

export const getOrderRefundedEmailStepId = "get-order-refunded-email";

// The refund email for the payment's newest refund. `input.id` is the payment's id, as in `payment.refunded`.
export const getOrderRefundedEmailStep = createStep(
  getOrderRefundedEmailStepId,
  async (input: SendEmailWorkflowInput, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY);
    const options = await getPluginOptions(container);

    const {
      data: [payment],
    } = await query.graph({
      entity: "payment",
      fields: [
        "id",
        "refunds.id",
        "refunds.amount",
        "refunds.created_at",
        // Through the order: payment -> collection -> payments returns no payments.
        "payment_collection.order.payment_collections.payments.amount",
        "payment_collection.order.payment_collections.payments.refunds.amount",
        "payment_collection.order.id",
        "payment_collection.order.display_id",
        "payment_collection.order.email",
        "payment_collection.order.locale",
        "payment_collection.order.no_notification",
        "payment_collection.order.currency_code",
        "payment_collection.order.shipping_address.first_name",
      ],
      filters: { id: input.id },
    });

    const order = payment?.payment_collection?.order;
    const orderPayments = (order?.payment_collections ?? []).flatMap(
      (c) => c?.payments ?? [],
    );

    const amounts = refundAmounts(
      payment?.refunds,
      orderPayments.flatMap((p) => p?.refunds ?? []),
    );

    if (!order?.email || order.no_notification || !amounts) {
      return new StepResponse<EmailStepResult<typeof order>>({
        resource: order ?? null,
        email: null,
      });
    }

    const data: OrderRefundedEmailProps = {
      locale: emailLocale(order.locale, options.locale),
      storeUrl: options.storefrontUrl,
      displayId: order.display_id ?? "",
      orderUrl: storefrontLink(options, options.paths.order, { id: order.id }),
      firstName: order.shipping_address?.first_name,
      currency: order.currency_code,
      amount: amounts.amount,
      refundedTotal: amounts.refundedTotal,
      // Not the order's total: refunds add credit lines that lower it.
      paidTotal: orderPayments.reduce(
        (sum, p) => sum + Number(p?.amount ?? 0),
        0,
      ),
    };

    const { bcc } = emailOptions(options, ResendEmailTemplates.ORDER_REFUNDED);

    return new StepResponse<EmailStepResult<typeof order>>({
      resource: order,
      email: {
        to: order.email,
        channel: "email",
        template: ResendEmailTemplates.ORDER_REFUNDED,
        data,
        trigger_type: "payment.refunded",
        resource_id: order.id,
        resource_type: "order",
        // One email per refund: an order can be refunded in parts.
        idempotency_key: `order-refunded-${amounts.refund.id}`,
        ...(bcc ? { provider_data: { bcc } } : {}),
      },
    });
  },
);
