import { sendNotificationsStep } from "@medusajs/medusa/core-flows";
import {
  createHook,
  createWorkflow,
  transform,
  when,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import { getOrderDeliveredEmailStep } from "./steps/get-order-fulfillment-email";
import type { SendEmailWorkflowInput } from "./types";
import { emailData, withEmailData } from "./utils/email-data";

export const sendOrderDeliveredEmailWorkflowId = "send-order-delivered-email";

// Sends the delivery email (template `order-delivered`) for a fulfillment id. Run on `delivery.created`.
export const sendOrderDeliveredEmailWorkflow = createWorkflow(
  sendOrderDeliveredEmailWorkflowId,
  (input: SendEmailWorkflowInput) => {
    const { resource: fulfillment, email } = getOrderDeliveredEmailStep(input);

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
