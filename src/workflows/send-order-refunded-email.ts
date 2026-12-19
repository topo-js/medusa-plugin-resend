import { sendNotificationsStep } from "@medusajs/medusa/core-flows";
import {
  createHook,
  createWorkflow,
  transform,
  when,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import { getOrderRefundedEmailStep } from "./steps/get-order-refunded-email";
import type { SendEmailWorkflowInput } from "./types";
import { emailData, withEmailData } from "./utils/email-data";

export const sendOrderRefundedEmailWorkflowId = "send-order-refunded-email";

// Sends the refund email (template `order-refunded`) for a payment's newest refund. Run on `payment.refunded`.
export const sendOrderRefundedEmailWorkflow = createWorkflow(
  sendOrderRefundedEmailWorkflowId,
  (input: SendEmailWorkflowInput) => {
    const { resource: order, email } = getOrderRefundedEmailStep(input);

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
