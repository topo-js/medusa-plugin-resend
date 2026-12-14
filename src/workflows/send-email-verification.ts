import { sendNotificationsStep } from "@medusajs/medusa/core-flows";
import {
  createHook,
  createWorkflow,
  transform,
  when,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import { getEmailVerificationEmailStep } from "./steps/get-email-verification-email";
import { emailData, withEmailData } from "./utils/email-data";

export const sendEmailVerificationWorkflowId = "send-email-verification";

/** The `auth.verification_requested` event data. */
export type SendEmailVerificationWorkflowInput = {
  entity_id: string;
  entity_type: string;
  code: string;
  auth_identity_id: string;
  expires_at?: string | Date | null;
};

// Sends the email verification link (template `email-verification`). Other entity types are skipped.
export const sendEmailVerificationWorkflow = createWorkflow(
  sendEmailVerificationWorkflowId,
  (input: SendEmailVerificationWorkflowInput) => {
    const { resource: verification, email } =
      getEmailVerificationEmailStep(input);

    // Return props from a handler to add to or override the template's data.
    const setEmailData = createHook("setEmailData", {
      verification,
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
