import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework";
import { ResendEmailTemplates } from "../providers/resend/types";
import { isEmailEnabled } from "../utils/options";
import { getPluginOptions } from "../workflows/utils/plugin-options";
import { sendOrderCanceledEmailWorkflow } from "../workflows/send-order-canceled-email";

// Tells the customer their order was canceled.
export default async function orderCanceledHandler({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  const options = await getPluginOptions(container);
  if (!isEmailEnabled(options, ResendEmailTemplates.ORDER_CANCELED)) {
    return;
  }

  await sendOrderCanceledEmailWorkflow(container).run({
    input: { id: data.id },
  });
}

export const config: SubscriberConfig = {
  event: "order.canceled",
  // Explicit id: Medusa otherwise infers it from the function name, which could
  // collide with a project's own subscriber.
  context: { subscriberId: "resend-order-canceled" },
};
