import { sendNotificationsStep } from "@medusajs/medusa/core-flows";
import {
  createHook,
  createWorkflow,
  transform,
  when,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import { getUserInviteEmailStep } from "./steps/get-user-invite-email";
import type { SendEmailWorkflowInput } from "./types";
import { emailData, withEmailData } from "./utils/email-data";

export const sendUserInviteEmailWorkflowId = "send-user-invite-email";

// Sends an admin invite (template `user-invite`) for an invite id. Run on `invite.created` and `invite.resent`.
export const sendUserInviteEmailWorkflow = createWorkflow(
  sendUserInviteEmailWorkflowId,
  (input: SendEmailWorkflowInput) => {
    const { resource: invite, email } = getUserInviteEmailStep(input);

    // Return props from a handler to add to or override the template's data.
    const setEmailData = createHook("setEmailData", {
      invite,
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
