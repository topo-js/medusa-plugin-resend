// English copy of the default templates. es.ts has the same keys.

const name = (firstName?: string | null) => (firstName ? `, ${firstName}` : "");

export const en = {
  common: {
    signOff: "Thanks,",
    team: (store: string) => `The ${store} team`,
    linkFallback: "Button not working? Copy this link into your browser:",
    order: (id: string | number) => `Order #${id}`,
    yourOrder: "Your order",
    yourAccount: "Your account",
    viewOrder: "View my order",
    progress: ["Received", "Shipped", "Delivered"],
    quantity: (n: number) => `Qty ${n}`,
    notYou: "Not you?",
    validity: "Valid",
    until: (date: string) => `Until ${date}`,
    contact: "Questions? Write to us at",
    orderReason: (store: string) =>
      `You are receiving this email because you placed an order at ${store}.`,
  },
  totals: {
    subtotal: "Subtotal",
    discount: "Discount",
    shipping: "Shipping",
    free: "Free",
    tax: "Tax",
    total: "Total",
    taxIncluded: (amount: string) => `Includes ${amount} tax`,
  },
  orderPlaced: {
    subject: (id: string | number) => `Order #${id} confirmed`,
    preview: (id: string | number, total: string) =>
      `Order #${id} · ${total}. We'll let you know as soon as it ships.`,
    eyebrow: (id: string | number, day: string) => `Order #${id} · ${day}`,
    title: (firstName?: string | null) =>
      `Thanks for your order${name(firstName)}`,
    lead: "We have received your order and are getting it ready. We'll email you as soon as it ships.",
    itemsTitle: "What you ordered",
    deliveryTitle: "Delivery",
    estimatedDelivery: "Estimated delivery",
    shippingMethod: "Shipping",
    address: "Address",
    note: "Keep this email: you may need it later.",
  },
  orderShipped: {
    subject: (id: string | number) => `Your order #${id} is on its way`,
    preview: (id: string | number) => `Your order #${id} has shipped.`,
    eyebrow: (id: string | number) => `Order #${id} · Shipped`,
    title: (firstName?: string | null) =>
      firstName
        ? `${firstName}, your order is on its way`
        : "Your order is on its way",
    lead: "It has left our warehouse and is on its way to you.",
    track: "Track my parcel",
    trackingTitle: "Track your parcel",
    trackingNumber: "Tracking number",
    parcel: (n: number) => `Parcel ${n}`,
    estimatedDelivery: "Estimated delivery",
    itemsTitle: "In this parcel",
    addressTitle: "Delivery address",
    note: "Keep this email until your order arrives: with the order number we can help you faster.",
  },
  orderDelivered: {
    subject: (id: string | number) => `Your order #${id} has been delivered`,
    preview: (id: string | number) =>
      `Your order #${id} has been delivered. If anything is wrong, we're here to help.`,
    eyebrow: (id: string | number) => `Order #${id} · Delivered`,
    title: (firstName?: string | null) =>
      firstName
        ? `${firstName}, your order has been delivered`
        : "Your order has been delivered",
    lead: "We hope everything arrived in perfect condition. If something is missing or wrong, let us know and we'll sort it out.",
    itemsTitle: "What you received",
    returnsTitle: "Not happy with something?",
    returnsPolicy: (days: number, free: boolean) =>
      `You have ${days} days from delivery to return it${free ? ", and returns are free" : ""}.`,
    returnsLink: "How to return an item",
  },
  orderCanceled: {
    subject: (id: string | number) => `Your order #${id} has been canceled`,
    preview: (id: string | number) =>
      `Your order #${id} has been canceled. If you were charged, we'll refund you.`,
    eyebrow: (id: string | number) => `Order #${id} · Canceled`,
    title: "Your order has been canceled",
    lead: "If you were already charged, we'll refund the amount to the same payment method. Depending on your bank, it can take a few days to show.",
    backToStore: "Back to the store",
    itemsTitle: "What it included",
    unexpectedTitle: "Didn't expect this?",
    unexpectedBody:
      "If you didn't ask for the cancellation or want your order back, reply to this email and we'll look into it with you.",
  },
  orderRefunded: {
    subject: (id: string | number) => `We've refunded your order #${id}`,
    preview: (id: string | number, amount: string) =>
      `We've refunded ${amount} for order #${id}.`,
    eyebrow: (id: string | number) => `Order #${id} · Refund`,
    title: (amount: string) => `We've refunded you ${amount}`,
    lead: "The money goes back to the payment method you used. Depending on your bank, it can take a few days to show.",
    detailsTitle: "Refund details",
    amount: "Refunded",
    refundedTotal: "Refunded so far",
    paidTotal: "Paid",
    note: "Keep this email as proof of the refund.",
  },
  abandonedCart: {
    subject: (last: boolean): string =>
      last ? "Your cart is about to expire" : "You left something in your cart",
    preview: "Your cart is saved. Pick up where you left off.",
    label: "Your cart",
    eyebrow: "Your cart is waiting",
    title: (firstName?: string | null) =>
      firstName ? `${firstName}, your cart is saved` : "Your cart is saved",
    lead: "You left these in your cart. They're still there, ready for checkout whenever you are.",
    lastLead:
      "This is our last reminder: we can't keep these items for you much longer.",
    button: "Back to my cart",
    itemsTitle: "In your cart",
    reason: (store: string) =>
      `You are receiving this email because you left items in your cart at ${store}.`,
  },
  orderTransferRequested: {
    subject: (id: string | number) => `Confirm the transfer of order #${id}`,
    preview: (id: string | number) =>
      `Confirm whether order #${id} moves to a customer account.`,
    eyebrow: "Order transfer",
    title: (id: string | number) => `Transfer order #${id} to an account?`,
    lead: (id: string | number, store: string) =>
      `Someone asked to move order #${id} to their ${store} account. If it was you, confirm it with the button.`,
    button: "Review the request",
    ifAccepted: "If you accept",
    ifAcceptedBody: "The account will be able to see and manage the order.",
    notYouBody: "Ignore this email: the order stays as it is.",
    reason: (id: string | number) =>
      `You are receiving this email because someone asked to link order #${id}, placed with this address, to a customer account.`,
  },
  passwordReset: {
    subject: "Reset your password",
    preview: "Your link to choose a new password.",
    eyebrow: "Account security",
    title: "Choose a new password",
    lead: (email: string) =>
      `We received a request to reset the password of ${email}. Use the button to choose a new one.`,
    button: "Choose a new password",
    minutes: (n: number) => `${n} minutes`,
    use: "Use",
    once: "Once",
    notYouBody: "Ignore this email: your password stays the same.",
    note: "We will never ask for your password by email or phone.",
    reason: (email: string) =>
      `You are receiving this email because a password reset was requested for ${email}.`,
  },
  userInvite: {
    subject: (store: string) => `You've been invited to the ${store} admin`,
    preview: (store: string) =>
      `You've been invited to the ${store} admin dashboard.`,
    label: "Team",
    eyebrow: "Team invite",
    title: (store: string) => `Join the ${store} admin`,
    lead: (email: string) =>
      `You've been invited to manage the store as ${email}. Use the button to create your account.`,
    button: "Accept invite",
    notExpected: "Didn't expect it?",
    notExpectedBody: "Ignore this email.",
    reason: (email: string) =>
      `You are receiving this email because ${email} was invited to the admin dashboard.`,
  },
  emailVerification: {
    subject: (store: string) => `Confirm your email for ${store}`,
    preview: (store: string) => `One click and your ${store} account is ready.`,
    eyebrow: "Welcome",
    title: "Confirm your email",
    lead: (store: string) =>
      `Thanks for creating your ${store} account. All that's left is to confirm this email is yours.`,
    button: "Confirm my email",
    notYouBody: "Ignore this email.",
    reason: (store: string) =>
      `You are receiving this email because an account was created with this address at ${store}.`,
  },
};

export type EmailMessages = typeof en;
