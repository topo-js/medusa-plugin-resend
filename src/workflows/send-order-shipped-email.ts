import { sendNotificationsStep } from "@medusajs/medusa/core-flows";
import {
  createHook,
  createWorkflow,
  transform,
  when,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import { getOrderShippedEmailStep } from "./steps/get-order-fulfillment-email";
import type { SendEmailWorkflowInput } from "./types";
import { emailData, withEmailData } from "./utils/email-data";

export const sendOrderShippedEmailWorkflowId = "send-order-shipped-email";

// Sends the shipment email (template `order-shipped`) for a fulfillment id. Run on `shipment.created`.
export const sendOrderShippedEmailWorkflow = createWorkflow(
  sendOrderShippedEmailWorkflowId,
  (input: SendEmailWorkflowInput) => {
    const { resource: fulfillment, email } = getOrderShippedEmailStep(input);

    // Return props from a handler to add to or override the template's data.
    const setEmailData = createHook("setEmailData", {
      fulfillment,
      data: transform({ email }, emailData),
    });

    const notification = transform(
      { email, result: setEmailData.getResult() },
      withEmailData,
    );

    when(
      "has-email",
      { notification },
      ({ notification }) => !!notification,
    ).then(() => {
      sendNotificationsStep(
        transform({ notification }, ({ notification }) => [notification!]),
      );
    });

    return new WorkflowResponse(notification, { hooks: [setEmailData] });
  },
);
