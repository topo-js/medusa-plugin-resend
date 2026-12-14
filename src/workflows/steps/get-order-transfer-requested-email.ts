import { Modules } from "@medusajs/framework/utils";
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk";
import {
  ResendEmailTemplates,
  type OrderTransferRequestedEmailProps,
} from "../../providers/resend/types";
import { storefrontLink } from "../../utils/options";
import { getPluginOptions } from "../utils/plugin-options";
import type { EmailStepResult } from "../types";
import type { SendOrderTransferRequestedEmailWorkflowInput } from "../send-order-transfer-requested-email";
import { emailLocale } from "../utils/order-emails";

export const getOrderTransferRequestedEmailStepId =
  "get-order-transfer-requested-email";

// Medusa creates the transfer request but sends nothing: the token goes to the order's email here.
export const getOrderTransferRequestedEmailStep = createStep(
  getOrderTransferRequestedEmailStepId,
  async (
    input: SendOrderTransferRequestedEmailWorkflowInput,
    { container },
  ) => {
    const orders = container.resolve(Modules.ORDER);
    const options = await getPluginOptions(container);

    const [order, change] = await Promise.all([
      orders.retrieveOrder(input.id, {
        select: ["id", "display_id", "email", "locale"],
      }),
      orders.retrieveOrderChange(input.order_change_id, {
        relations: ["actions"],
      }),
    ]);

    const token = change.actions?.find(
      (a) => typeof a.details?.token === "string",
    )?.details?.token as string | undefined;

    if (!order.email || !token) {
      return new StepResponse<EmailStepResult<typeof order>>({
        resource: order,
        email: null,
      });
    }

    const data: OrderTransferRequestedEmailProps = {
      locale: emailLocale(order.locale, options.locale),
      storeUrl: options.storefrontUrl,
      displayId: order.display_id,
      url: storefrontLink(options, options.paths.orderTransfer, {
        id: order.id,
        token,
      }),
    };

    return new StepResponse<EmailStepResult<typeof order>>({
      resource: order,
      email: {
        to: order.email,
        channel: "email",
        template: ResendEmailTemplates.ORDER_TRANSFER_REQUESTED,
        data,
        trigger_type: "order.transfer_requested",
        resource_id: order.id,
        resource_type: "order",
        idempotency_key: `order-transfer-requested-${change.id}`,
      },
    });
  },
);
