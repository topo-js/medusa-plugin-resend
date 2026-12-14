import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework";
import { ResendEmailTemplates } from "../providers/resend/types";
import { isEmailEnabled } from "../utils/options";
import { getPluginOptions } from "../workflows/utils/plugin-options";
import { sendOrderShippedEmailWorkflow } from "../workflows/send-order-shipped-email";

// Shipment email for the fulfillment; the admin's "Send notification" off sets no_notification.
export default async function shipmentCreatedHandler({
  event: { data },
  container,
}: SubscriberArgs<{ id: string; no_notification?: boolean }>) {
  const options = await getPluginOptions(container);
  if (
    data.no_notification ||
    !isEmailEnabled(options, ResendEmailTemplates.ORDER_SHIPPED)
  ) {
    return;
  }

  await sendOrderShippedEmailWorkflow(container).run({
    input: { id: data.id },
  });
}

export const config: SubscriberConfig = {
  event: "shipment.created",
  // Explicit id: Medusa otherwise infers it from the function name, which could
  // collide with a project's own subscriber.
  context: { subscriberId: "resend-shipment-created" },
};
