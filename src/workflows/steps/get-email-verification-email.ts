import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk";
import {
  ResendEmailTemplates,
  type EmailVerificationEmailProps,
} from "../../providers/resend/types";
import { storefrontLink } from "../../utils/options";
import type { SendEmailVerificationWorkflowInput } from "../send-email-verification";
import { getPluginOptions } from "../utils/plugin-options";
import type { EmailStepResult } from "../types";

export const getEmailVerificationEmailStepId = "get-email-verification-email";

// Only email verifications: other entity types (phone...) are not for this provider.
export const getEmailVerificationEmailStep = createStep(
  getEmailVerificationEmailStepId,
  async (input: SendEmailVerificationWorkflowInput, { container }) => {
    if (input.entity_type !== "email") {
      return new StepResponse<EmailStepResult<typeof input>>({
        resource: input,
        email: null,
      });
    }

    const options = await getPluginOptions(container);
    const data: EmailVerificationEmailProps = {
      locale: options.locale,
      storeUrl: options.storefrontUrl,
      url: storefrontLink(
        options,
        options.paths.emailVerification,
        {},
        { token: input.code },
      ),
      expiresAt: input.expires_at
        ? new Date(input.expires_at).toISOString()
        : null,
    };

    return new StepResponse<EmailStepResult<typeof input>>({
      resource: input,
      email: {
        to: input.entity_id,
        channel: "email",
        template: ResendEmailTemplates.EMAIL_VERIFICATION,
        data,
        trigger_type: "auth.verification_requested",
        resource_id: input.auth_identity_id,
        resource_type: "auth_identity",
        idempotency_key: `email-verification-${input.code}`,
      },
    });
  },
);
