import { sendNotificationsStep } from "@medusajs/medusa/core-flows";
import {
  createHook,
  createWorkflow,
  transform,
  when,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import { getOrderTransferRequestedEmailStep } from "./steps/get-order-transfer-requested-email";
import type { SendEmailWorkflowInput } from "./types";
import { emailData, withEmailData } from "./utils/email-data";

export const sendOrderTransferRequestedEmailWorkflowId =
  "send-order-transfer-requested-email";

/** The `order.transfer_requested` event data. */
export type SendOrderTransferRequestedEmailWorkflowInput =
  SendEmailWorkflowInput & {
    order_change_id: string;
  };

// Sends the transfer confirmation link (template `order-transfer-requested`) to the order's email.
export const sendOrderTransferRequestedEmailWorkflow = createWorkflow(
  sendOrderTransferRequestedEmailWorkflowId,
  (input: SendOrderTransferRequestedEmailWorkflowInput) => {
    const { resource: order, email } =
      getOrderTransferRequestedEmailStep(input);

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
