import { sendNotificationsStep } from "@medusajs/medusa/core-flows";
import {
  createHook,
  createWorkflow,
  transform,
  when,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import { getPasswordResetEmailStep } from "./steps/get-password-reset-email";
import { emailData, withEmailData } from "./utils/email-data";

export const sendPasswordResetEmailWorkflowId = "send-password-reset-email";

/** The `auth.password_reset` event data. */
export type SendPasswordResetEmailWorkflowInput = {
  entity_id: string;
  actor_type: string;
  token: string;
};

// Sends the password reset link (template `password-reset`): the dashboard's page for admin users, the storefront's for customers.
export const sendPasswordResetEmailWorkflow = createWorkflow(
  sendPasswordResetEmailWorkflowId,
  (input: SendPasswordResetEmailWorkflowInput) => {
    const { resource: resetRequest, email } = getPasswordResetEmailStep(input);

    // Return props from a handler to add to or override the template's data.
    const setEmailData = createHook("setEmailData", {
      resetRequest,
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
