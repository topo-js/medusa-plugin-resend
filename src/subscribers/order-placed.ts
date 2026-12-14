import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework";
import { ResendEmailTemplates } from "../providers/resend/types";
import { isEmailEnabled } from "../utils/options";
import { getPluginOptions } from "../workflows/utils/plugin-options";
import { sendOrderPlacedEmailWorkflow } from "../workflows/send-order-placed-email";

// Order confirmation to the customer.
export default async function orderPlacedHandler({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  const options = await getPluginOptions(container);
  if (!isEmailEnabled(options, ResendEmailTemplates.ORDER_PLACED)) {
    return;
  }

  await sendOrderPlacedEmailWorkflow(container).run({
    input: { id: data.id },
  });
}

export const config: SubscriberConfig = {
  event: "order.placed",
  // Explicit id: Medusa otherwise infers it from the function name, which could
  // collide with a project's own subscriber.
  context: { subscriberId: "resend-order-placed" },
};
