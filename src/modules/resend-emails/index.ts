import { Module } from "@medusajs/framework/utils";
import ResendEmailsModuleService from "./service";

export const RESEND_EMAILS_MODULE = "resendEmails";

export default Module(RESEND_EMAILS_MODULE, {
  service: ResendEmailsModuleService,
});

export { ResendEmailsModuleService };
