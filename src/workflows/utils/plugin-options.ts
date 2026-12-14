import type { MedusaContainer } from "@medusajs/framework/types";
import { RESEND_EMAILS_MODULE } from "../../modules/resend-emails";
import type ResendEmailsModuleService from "../../modules/resend-emails/service";

/** The plugin's options, from its module (Medusa gives a plugin's options to its modules only). */
export const getPluginOptions = (container: Pick<MedusaContainer, "resolve">) =>
  container
    .resolve<ResendEmailsModuleService>(RESEND_EMAILS_MODULE)
    .getOptions();
