import { sendNotificationsStep } from "@medusajs/medusa/core-flows";
import {
  createHook,
  createWorkflow,
  transform,
  when,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import { getOrderCanceledEmailStep } from "./steps/get-order-canceled-email";
import type { SendEmailWorkflowInput } from "./types";
import { emailData, withEmailData } from "./utils/email-data";

export const sendOrderCanceledEmailWorkflowId = "send-order-canceled-email";

// Sends the cancellation email (template `order-canceled`) for an order. Run on `order.canceled`.
export const sendOrderCanceledEmailWorkflow = createWorkflow(
  sendOrderCanceledEmailWorkflowId,
  (input: SendEmailWorkflowInput) => {
    const { resource: order, email } = getOrderCanceledEmailStep(input);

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
