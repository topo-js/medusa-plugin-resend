import { ModuleProvider, Modules } from "@medusajs/framework/utils";
import ResendNotificationProviderService from "./service";

export default ModuleProvider(Modules.NOTIFICATION, {
  services: [ResendNotificationProviderService],
});

export { defaultTemplates } from "./templates";
export { EMAIL_LANGUAGES, getEmailMessages } from "./i18n";
export type { EmailMessages } from "./i18n";
export { ResendEmailTemplates } from "./types";
export type {
  AbandonedCartEmailProps,
  EmailAddress,
  EmailBaseProps,
  EmailDeliveryWindow,
  EmailItem,
  EmailVerificationEmailProps,
  OrderCanceledEmailProps,
  OrderDeliveredEmailProps,
  OrderPlacedEmailProps,
  OrderRefundedEmailProps,
  OrderShippedEmailProps,
  OrderTransferRequestedEmailProps,
  PasswordResetEmailProps,
  ResendEmailTemplate,
  ResendEmailTemplateName,
  ResendOptions,
  ResendProviderData,
  ResendTheme,
  UserInviteEmailProps,
} from "./types";
