import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework";
import { ResendEmailTemplates } from "../providers/resend/types";
import { isEmailEnabled } from "../utils/options";
import { getPluginOptions } from "../workflows/utils/plugin-options";
import {
  sendEmailVerificationWorkflow,
  type SendEmailVerificationWorkflowInput,
} from "../workflows/send-email-verification";

// Email verification link for new accounts.
export default async function verificationRequestedHandler({
  event: { data },
  container,
}: SubscriberArgs<SendEmailVerificationWorkflowInput>) {
  const options = await getPluginOptions(container);
  if (!isEmailEnabled(options, ResendEmailTemplates.EMAIL_VERIFICATION)) {
    return;
  }

  await sendEmailVerificationWorkflow(container).run({
    input: data,
  });
}

export const config: SubscriberConfig = {
  event: "auth.verification_requested",
  // Explicit id: Medusa otherwise infers it from the function name, which could
  // collide with a project's own subscriber.
  context: { subscriberId: "resend-verification-requested" },
};
