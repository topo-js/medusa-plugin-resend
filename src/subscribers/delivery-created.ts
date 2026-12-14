import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework";
import { ResendEmailTemplates } from "../providers/resend/types";
import { isEmailEnabled } from "../utils/options";
import { getPluginOptions } from "../workflows/utils/plugin-options";
import { sendOrderDeliveredEmailWorkflow } from "../workflows/send-order-delivered-email";

// Delivery email for the fulfillment; skipped when the admin turned notifications off.
export default async function deliveryCreatedHandler({
  event: { data },
  container,
}: SubscriberArgs<{ id: string; no_notification?: boolean }>) {
  const options = await getPluginOptions(container);
  if (
    data.no_notification ||
    !isEmailEnabled(options, ResendEmailTemplates.ORDER_DELIVERED)
  ) {
    return;
  }

  await sendOrderDeliveredEmailWorkflow(container).run({
    input: { id: data.id },
  });
}

export const config: SubscriberConfig = {
  event: "delivery.created",
  // Explicit id: Medusa otherwise infers it from the function name, which could
  // collide with a project's own subscriber.
  context: { subscriberId: "resend-delivery-created" },
};
