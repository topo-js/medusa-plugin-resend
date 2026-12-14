import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework";
import { ResendEmailTemplates } from "../providers/resend/types";
import { isEmailEnabled } from "../utils/options";
import { getPluginOptions } from "../workflows/utils/plugin-options";
import { sendUserInviteEmailWorkflow } from "../workflows/send-user-invite-email";

// Admin invite, sent again with the new token when it is resent.
export default async function inviteCreatedHandler({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  const options = await getPluginOptions(container);
  if (!isEmailEnabled(options, ResendEmailTemplates.USER_INVITE)) {
    return;
  }

  await sendUserInviteEmailWorkflow(container).run({
    input: { id: data.id },
  });
}

export const config: SubscriberConfig = {
  event: ["invite.created", "invite.resent"],
  // Explicit id: Medusa otherwise infers it from the function name, which could
  // collide with a project's own subscriber.
  context: { subscriberId: "resend-invite-created" },
};
