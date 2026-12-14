import type { ResendEmailTemplateName } from "../providers/resend/types";

/** Input of the send-email workflows that take the id of the resource the event names. */
export type SendEmailWorkflowInput = {
  id: string;
};

/** A notification ready for `sendNotificationsStep`, built by the plugin's steps. */
export type EmailNotification = {
  to: string;
  channel: "email";
  template: ResendEmailTemplateName;
  data: Record<string, unknown>;
  trigger_type: string;
  resource_id?: string;
  resource_type?: string;
  idempotency_key: string;
  provider_data?: Record<string, unknown>;
};

/** What a step hands to the workflow: the notification, or null when nothing is sent. */
export type EmailStepResult<Resource> = {
  resource: Resource | null;
  email: EmailNotification | null;
};
