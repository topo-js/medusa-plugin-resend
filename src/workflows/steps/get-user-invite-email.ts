import { Modules } from "@medusajs/framework/utils";
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk";
import {
  ResendEmailTemplates,
  type UserInviteEmailProps,
} from "../../providers/resend/types";
import { withQuery } from "../../utils/options";
import { getPluginOptions } from "../utils/plugin-options";
import type { EmailStepResult, SendEmailWorkflowInput } from "../types";

export const getUserInviteEmailStepId = "get-user-invite-email";

// The dashboard's own invite page accepts the token.
export const getUserInviteEmailStep = createStep(
  getUserInviteEmailStepId,
  async (input: SendEmailWorkflowInput, { container }) => {
    const options = await getPluginOptions(container);
    const invite = await container
      .resolve(Modules.USER)
      .retrieveInvite(input.id, {
        select: ["id", "email", "token", "expires_at", "accepted"],
      });

    if (invite.accepted) {
      return new StepResponse<EmailStepResult<typeof invite>>({
        resource: invite,
        email: null,
      });
    }

    const data: UserInviteEmailProps = {
      locale: options.locale,
      email: invite.email,
      url: withQuery(`${options.adminUrl}/invite`, { token: invite.token }),
      expiresAt: invite.expires_at
        ? new Date(invite.expires_at).toISOString()
        : null,
    };

    return new StepResponse<EmailStepResult<typeof invite>>({
      resource: invite,
      email: {
        to: invite.email,
        channel: "email",
        template: ResendEmailTemplates.USER_INVITE,
        data,
        trigger_type: "invite.created",
        resource_id: invite.id,
        resource_type: "invite",
        // Resending rotates the token, so each send gets its own key.
        idempotency_key: `user-invite-${invite.token}`,
      },
    });
  },
);
