import type { EmailMessages } from "./en";

// Spanish copy of the default templates.

const nombre = (firstName?: string | null) =>
  firstName ? `, ${firstName}` : "";

export const es: EmailMessages = {
  common: {
    signOff: "Un saludo,",
    team: (store) => `El equipo de ${store}`,
    linkFallback: "¿El botón no funciona? Copia este enlace en tu navegador:",
    order: (id) => `Pedido nº ${id}`,
    yourOrder: "Tu pedido",
    yourAccount: "Tu cuenta",
    viewOrder: "Ver mi pedido",
    progress: ["Recibido", "En camino", "Entregado"],
    quantity: (n) => `${n} ${n === 1 ? "unidad" : "unidades"}`,
    notYou: "¿No has sido tú?",
    validity: "Validez",
    until: (date) => `Hasta el ${date}`,
    contact: "¿Dudas? Escríbenos a",
    orderReason: (store) =>
      `Recibes este correo porque has hecho un pedido en ${store}.`,
  },
  totals: {
    subtotal: "Subtotal",
    discount: "Descuento",
    shipping: "Envío",
    free: "Gratis",
    tax: "IVA",
    total: "Total",
    taxIncluded: (amount) => `IVA incluido: ${amount}`,
  },
  orderPlaced: {
    subject: (id) => `Hemos recibido tu pedido nº ${id}`,
    preview: (id, total) =>
      `Pedido nº ${id} · ${total}. Te avisaremos en cuanto salga.`,
    eyebrow: (id, day) => `Pedido nº ${id} · ${day}`,
    title: (firstName) => `Gracias por tu pedido${nombre(firstName)}`,
    lead: "Ya lo tenemos. Lo preparamos con cuidado y te escribimos en cuanto salga hacia ti.",
    itemsTitle: "Qué contiene tu pedido",
    deliveryTitle: "Cuándo y dónde llega",
    estimatedDelivery: "Entrega estimada",
    shippingMethod: "Envío",
    address: "Dirección",
    note: "Conserva este correo: puede que necesites volver a leerlo.",
  },
  orderShipped: {
    subject: (id) => `Tu pedido nº ${id} va de camino`,
    preview: (id) => `Tu pedido nº ${id} ya ha salido.`,
    eyebrow: (id) => `Pedido nº ${id} · En camino`,
    title: (firstName) =>
      firstName
        ? `${firstName}, tu pedido va de camino`
        : "Tu pedido va de camino",
    lead: "Ya ha salido de nuestro almacén y va hacia ti.",
    track: "Seguir mi envío",
    trackingTitle: "Sigue tu paquete",
    trackingNumber: "Nº de seguimiento",
    parcel: (n) => `Bulto ${n}`,
    estimatedDelivery: "Entrega estimada",
    itemsTitle: "Qué va en este paquete",
    addressTitle: "Dónde lo entregamos",
    note: "Guarda este correo hasta que llegue: con el número de pedido te ayudamos más rápido si nos escribes.",
  },
  orderDelivered: {
    subject: (id) => `Tu pedido nº ${id} ya está contigo`,
    preview: (id) =>
      `Tu pedido nº ${id} ya está contigo. Si algo no está bien, te ayudamos.`,
    eyebrow: (id) => `Pedido nº ${id} · Entregado`,
    title: (firstName) =>
      firstName
        ? `${firstName}, tu pedido ya está contigo`
        : "Tu pedido ya está contigo",
    lead: "Esperamos que todo haya llegado perfecto. Si falta algo o algo no está bien, dínoslo y lo solucionamos.",
    itemsTitle: "Qué has recibido",
    returnsTitle: "Si algo no te convence",
    returnsPolicy: (days, free) =>
      `Tienes ${days} días desde la entrega para devolverlo${free ? ", y la devolución es gratis" : ""}.`,
    returnsLink: "Cómo hacer una devolución",
  },
  orderCanceled: {
    subject: (id) => `Hemos cancelado tu pedido nº ${id}`,
    preview: (id) =>
      `Hemos cancelado tu pedido nº ${id}. Si ya se había cobrado, te devolvemos el importe.`,
    eyebrow: (id) => `Pedido nº ${id} · Cancelado`,
    title: "Hemos cancelado tu pedido",
    lead: "Si ya se había cobrado, te devolvemos el importe al mismo método de pago. Según tu banco, puede tardar unos días en aparecer.",
    backToStore: "Volver a la tienda",
    itemsTitle: "Qué incluía",
    unexpectedTitle: "¿No lo esperabas?",
    unexpectedBody:
      "Si no has pedido tú la cancelación o quieres recuperar el pedido, responde a este correo y lo revisamos contigo.",
  },
  orderRefunded: {
    subject: (id) => `Te hemos devuelto el dinero del pedido nº ${id}`,
    preview: (id, amount) => `Te hemos devuelto ${amount} del pedido nº ${id}.`,
    eyebrow: (id) => `Pedido nº ${id} · Reembolso`,
    title: (amount) => `Te hemos devuelto ${amount}`,
    lead: "El dinero vuelve al mismo método de pago que usaste. Según tu banco, puede tardar unos días en aparecer.",
    detailsTitle: "Detalle del reembolso",
    amount: "Reembolsado",
    refundedTotal: "Reembolsado en total",
    paidTotal: "Pagado",
    note: "Guarda este correo como justificante del reembolso.",
  },
  abandonedCart: {
    subject: (last) =>
      last
        ? "Tu carrito está a punto de caducar"
        : "Te has dejado algo en el carrito",
    preview: "Tu carrito sigue guardado. Sigue donde lo dejaste.",
    label: "Tu carrito",
    eyebrow: "Tu carrito te espera",
    title: (firstName) =>
      firstName
        ? `${firstName}, tu carrito sigue guardado`
        : "Tu carrito sigue guardado",
    lead: "Te dejaste estos productos en el carrito. Siguen ahí, listos para cuando quieras terminar la compra.",
    lastLead:
      "Es nuestro último aviso: no podemos guardarte estos productos mucho más tiempo.",
    button: "Volver a mi carrito",
    itemsTitle: "En tu carrito",
    reason: (store) =>
      `Recibes este correo porque dejaste productos en tu carrito de ${store}.`,
  },
  orderTransferRequested: {
    subject: (id) => `Confirma la vinculación del pedido nº ${id}`,
    preview: (id) =>
      `Confirma si el pedido nº ${id} pasa a una cuenta de cliente.`,
    eyebrow: "Vincular pedido",
    title: (id) => `¿Vinculamos el pedido nº ${id} a una cuenta?`,
    lead: (id, store) =>
      `Alguien ha pedido que el pedido nº ${id} pase a su cuenta de ${store}. Si has sido tú, confírmalo desde el botón.`,
    button: "Revisar la solicitud",
    ifAccepted: "Si la aceptas",
    ifAcceptedBody: "La cuenta podrá ver y gestionar el pedido.",
    notYouBody: "Ignora este correo: el pedido seguirá como está.",
    reason: (id) =>
      `Recibes este correo porque se ha pedido vincular el pedido nº ${id}, hecho con esta dirección, a una cuenta de cliente.`,
  },
  passwordReset: {
    subject: "Tu enlace para cambiar la contraseña",
    preview: "Tu enlace para elegir una contraseña nueva.",
    eyebrow: "Seguridad de tu cuenta",
    title: "Elige una contraseña nueva",
    lead: (email) =>
      `Hemos recibido una solicitud para cambiar la contraseña de ${email}. Pulsa el botón y elige la nueva.`,
    button: "Elegir contraseña nueva",
    minutes: (n) => `${n} minutos`,
    use: "Uso",
    once: "Un solo uso",
    notYouBody: "Ignora este correo: tu contraseña seguirá siendo la misma.",
    note: "Nunca te pediremos tu contraseña por correo ni por teléfono.",
    reason: (email) =>
      `Recibes este correo porque se ha pedido cambiar la contraseña de ${email}.`,
  },
  userInvite: {
    subject: (store) => `Te han invitado al panel de ${store}`,
    preview: (store) =>
      `Te han invitado al panel de administración de ${store}.`,
    label: "Equipo",
    eyebrow: "Invitación al equipo",
    title: (store) => `Únete al panel de ${store}`,
    lead: (email) =>
      `Te han invitado a gestionar la tienda con ${email}. Pulsa el botón para crear tu cuenta.`,
    button: "Aceptar invitación",
    notExpected: "¿No lo esperabas?",
    notExpectedBody: "Ignora este correo.",
    reason: (email) =>
      `Recibes este correo porque se ha invitado a ${email} al panel de administración.`,
  },
  emailVerification: {
    subject: (store) => `Confirma tu correo en ${store}`,
    preview: (store) => `Un clic y tu cuenta de ${store} queda lista.`,
    eyebrow: "Te damos la bienvenida",
    title: "Confirma tu correo",
    lead: (store) =>
      `Gracias por crear tu cuenta en ${store}. Solo falta confirmar que este correo es tuyo.`,
    button: "Confirmar mi correo",
    notYouBody: "Ignora este correo.",
    reason: (store) =>
      `Recibes este correo porque se ha creado una cuenta con esta dirección en ${store}.`,
  },
};
