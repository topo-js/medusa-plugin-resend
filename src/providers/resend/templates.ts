import OrderCanceledEmail, {
  subject as orderCanceledSubject,
} from "./emails/order-canceled";
import OrderDeliveredEmail, {
  subject as orderDeliveredSubject,
} from "./emails/order-delivered";
import OrderPlacedEmail, {
  subject as orderPlacedSubject,
} from "./emails/order-placed";
import OrderShippedEmail, {
  subject as orderShippedSubject,
} from "./emails/order-shipped";
import OrderTransferRequestedEmail, {
  subject as orderTransferRequestedSubject,
} from "./emails/order-transfer-requested";
import PasswordResetEmail, {
  subject as passwordResetSubject,
} from "./emails/password-reset";
import UserInviteEmail, {
  subject as userInviteSubject,
} from "./emails/user-invite";
import EmailVerificationEmail, {
  subject as emailVerificationSubject,
} from "./emails/email-verification";
import OrderRefundedEmail, {
  subject as orderRefundedSubject,
} from "./emails/order-refunded";
import AbandonedCartEmail, {
  subject as abandonedCartSubject,
} from "./emails/abandoned-cart";
import {
  ResendEmailTemplates,
  type ResendEmailTemplate,
  type ResendEmailTemplateName,
} from "./types";

/** The plugin's React Email templates, by notification `template` name. */
export const defaultTemplates: Record<
  ResendEmailTemplateName,
  ResendEmailTemplate
> = {
  [ResendEmailTemplates.ORDER_PLACED]: {
    component: OrderPlacedEmail,
    subject: orderPlacedSubject,
  },
  [ResendEmailTemplates.ORDER_SHIPPED]: {
    component: OrderShippedEmail,
    subject: orderShippedSubject,
  },
  [ResendEmailTemplates.ORDER_DELIVERED]: {
    component: OrderDeliveredEmail,
    subject: orderDeliveredSubject,
  },
  [ResendEmailTemplates.ORDER_CANCELED]: {
    component: OrderCanceledEmail,
    subject: orderCanceledSubject,
  },
  [ResendEmailTemplates.ORDER_TRANSFER_REQUESTED]: {
    component: OrderTransferRequestedEmail,
    subject: orderTransferRequestedSubject,
  },
  [ResendEmailTemplates.PASSWORD_RESET]: {
    component: PasswordResetEmail,
    subject: passwordResetSubject,
  },
  [ResendEmailTemplates.USER_INVITE]: {
    component: UserInviteEmail,
    subject: userInviteSubject,
  },
  [ResendEmailTemplates.EMAIL_VERIFICATION]: {
    component: EmailVerificationEmail,
    subject: emailVerificationSubject,
  },
  [ResendEmailTemplates.ORDER_REFUNDED]: {
    component: OrderRefundedEmail,
    subject: orderRefundedSubject,
  },
  [ResendEmailTemplates.ABANDONED_CART]: {
    component: AbandonedCartEmail,
    subject: abandonedCartSubject,
  },
};
