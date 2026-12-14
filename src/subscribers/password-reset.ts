import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework";
import { ResendEmailTemplates } from "../providers/resend/types";
import { isEmailEnabled } from "../utils/options";
import { getPluginOptions } from "../workflows/utils/plugin-options";
import { sendPasswordResetEmailWorkflow } from "../workflows/send-password-reset-email";

// Password reset link for customers and admin users.
export default async function passwordResetHandler({
  event: { data },
  container,
}: SubscriberArgs<{ entity_id: string; actor_type: string; token: string }>) {
  const options = await getPluginOptions(container);
  if (!isEmailEnabled(options, ResendEmailTemplates.PASSWORD_RESET)) {
    return;
  }

  await sendPasswordResetEmailWorkflow(container).run({
    input: data,
  });
}

export const config: SubscriberConfig = {
  event: "auth.password_reset",
  // Explicit id: Medusa otherwise infers it from the function name, which could
  // collide with a project's own subscriber.
  context: { subscriberId: "resend-password-reset" },
};
