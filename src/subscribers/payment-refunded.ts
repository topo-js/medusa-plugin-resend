import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework";
import { ResendEmailTemplates } from "../providers/resend/types";
import { isEmailEnabled } from "../utils/options";
import { getPluginOptions } from "../workflows/utils/plugin-options";
import { sendOrderRefundedEmailWorkflow } from "../workflows/send-order-refunded-email";

// Tells the customer a refund was issued; `id` is the payment's.
export default async function paymentRefundedHandler({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  const options = await getPluginOptions(container);
  if (!isEmailEnabled(options, ResendEmailTemplates.ORDER_REFUNDED)) {
    return;
  }

  await sendOrderRefundedEmailWorkflow(container).run({
    input: { id: data.id },
  });
}

export const config: SubscriberConfig = {
  event: "payment.refunded",
  // Explicit id: Medusa otherwise infers it from the function name, which could
  // collide with a project's own subscriber.
  context: { subscriberId: "resend-payment-refunded" },
};
