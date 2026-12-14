import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework";
import { ResendEmailTemplates } from "../providers/resend/types";
import { isEmailEnabled } from "../utils/options";
import { getPluginOptions } from "../workflows/utils/plugin-options";
import { sendOrderTransferRequestedEmailWorkflow } from "../workflows/send-order-transfer-requested-email";

// Medusa creates the transfer request but sends nothing: the confirmation link goes out here.
export default async function orderTransferRequestedHandler({
  event: { data },
  container,
}: SubscriberArgs<{ id: string; order_change_id: string }>) {
  const options = await getPluginOptions(container);
  if (!isEmailEnabled(options, ResendEmailTemplates.ORDER_TRANSFER_REQUESTED)) {
    return;
  }

  await sendOrderTransferRequestedEmailWorkflow(container).run({
    input: data,
  });
}

export const config: SubscriberConfig = {
  event: "order.transfer_requested",
  // Explicit id: Medusa otherwise infers it from the function name, which could
  // collide with a project's own subscriber.
  context: { subscriberId: "resend-order-transfer-requested" },
};
