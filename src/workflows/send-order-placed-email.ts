import { sendNotificationsStep } from "@medusajs/medusa/core-flows";
import {
  createHook,
  createWorkflow,
  transform,
  when,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import { getOrderPlacedEmailStep } from "./steps/get-order-placed-email";
import type { SendEmailWorkflowInput } from "./types";
import { emailData, withEmailData } from "./utils/email-data";

export const sendOrderPlacedEmailWorkflowId = "send-order-placed-email";

// Sends the order confirmation (template `order-placed`) for an order. Run on `order.placed`.
export const sendOrderPlacedEmailWorkflow = createWorkflow(
  sendOrderPlacedEmailWorkflowId,
  (input: SendEmailWorkflowInput) => {
    const { resource: order, email } = getOrderPlacedEmailStep(input);

    // Return props from a handler to add to or override the template's data.
    const setEmailData = createHook("setEmailData", {
      order,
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
