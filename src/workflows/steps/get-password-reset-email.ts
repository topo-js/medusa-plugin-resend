import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk";
import {
  ResendEmailTemplates,
  type PasswordResetEmailProps,
} from "../../providers/resend/types";
import { storefrontLink, withQuery } from "../../utils/options";
import type { SendPasswordResetEmailWorkflowInput } from "../send-password-reset-email";
import { getPluginOptions } from "../utils/plugin-options";
import type { EmailStepResult } from "../types";

// Medusa's reset tokens live 15 minutes (core-flows RESET_PASSWORD_TOKEN_TTL_SECONDS).
const RESET_TOKEN_MINUTES = 15;

export const getPasswordResetEmailStepId = "get-password-reset-email";

// Admin users reset on the dashboard's own page, customers (and any other actor) on the storefront.
export const getPasswordResetEmailStep = createStep(
  getPasswordResetEmailStepId,
  async (input: SendPasswordResetEmailWorkflowInput, { container }) => {
    const options = await getPluginOptions(container);
    const query = { token: input.token, email: input.entity_id };

    const url =
      input.actor_type === "user"
        ? withQuery(`${options.adminUrl}/reset-password`, query)
        : storefrontLink(options, options.paths.resetPassword, {}, query);

    const data: PasswordResetEmailProps = {
      locale: options.locale,
      storeUrl: options.storefrontUrl,
      email: input.entity_id,
      url,
      expiresInMinutes: RESET_TOKEN_MINUTES,
    };

    return new StepResponse<EmailStepResult<typeof input>>({
      resource: input,
      email: {
        to: input.entity_id,
        channel: "email",
        template: ResendEmailTemplates.PASSWORD_RESET,
        data,
        trigger_type: "auth.password_reset",
        resource_type: input.actor_type,
        idempotency_key: `password-reset-${input.token}`,
      },
    });
  },
);
