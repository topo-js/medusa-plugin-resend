import type {
  Logger,
  ProviderSendNotificationDTO,
  ProviderSendNotificationResultsDTO,
} from "@medusajs/framework/types";
import {
  AbstractNotificationProviderService,
  MedusaError,
} from "@medusajs/framework/utils";
import { senderName } from "./components/theme";
import { defaultTemplates } from "./templates";
import type {
  ResendEmailTemplate,
  ResendOptions,
  ResendProviderData,
  ResendSendEmailBody,
  ResendTheme,
} from "./types";

type InjectedDependencies = {
  logger: Logger;
};

const PROVIDER_DATA_KEYS = [
  "cc",
  "bcc",
  "reply_to",
  "headers",
  "tags",
  "scheduled_at",
  "topic_id",
] as const;

/**
 * Sends email notifications through Resend's REST API (no SDK).
 *
 * The content of an email comes from, in order:
 * 1. the notification's `content` (`html` and/or `text`, with `subject`), sent as is;
 * 2. the React Email template registered under the notification's `template` in the `templates`
 *    option, else the plugin's default template of that name (`ResendEmailTemplates`), rendered
 *    with the notification's `data` and the `theme` option as props;
 * 3. otherwise, the Resend template whose id or alias is the notification's `template`, with the
 *    notification's `data` as its variables.
 */
class ResendNotificationProviderService extends AbstractNotificationProviderService {
  static identifier = "notification-resend";

  protected logger_: Logger;
  protected options_: ResendOptions;
  protected templates_: Record<string, ResendEmailTemplate>;
  protected theme_: ResendTheme;

  static validateOptions(options: Record<string, unknown>) {
    for (const key of ["apiKey", "from"]) {
      if (!options[key]) {
        throw new MedusaError(
          MedusaError.Types.INVALID_DATA,
          `Resend: the "${key}" option is required`,
        );
      }
    }
  }

  constructor({ logger }: InjectedDependencies, options: ResendOptions) {
    super();
    this.logger_ = logger;
    this.options_ = options;
    this.templates_ = {
      ...(options.defaultTemplates === false ? {} : defaultTemplates),
      ...options.templates,
    };
    this.theme_ = {
      ...options.theme,
      storeName: options.theme?.storeName ?? senderName(options.from),
    };
  }

  async send(
    notification: ProviderSendNotificationDTO,
  ): Promise<ProviderSendNotificationResultsDTO> {
    const providerData = (notification.provider_data ??
      {}) as ResendProviderData;

    const body: ResendSendEmailBody = {
      from: notification.from?.trim() || this.options_.from,
      to: [notification.to],
      ...(this.options_.replyTo ? { reply_to: this.options_.replyTo } : {}),
      ...pick(providerData, PROVIDER_DATA_KEYS),
      ...(await this.buildContent(notification)),
    };

    const attachments = notification.attachments?.map((a) => ({
      content: a.content,
      filename: a.filename,
      ...(a.content_type ? { content_type: a.content_type } : {}),
      // Inline images are referenced from the HTML as cid:<id>.
      ...(a.disposition === "inline" && a.id ? { content_id: a.id } : {}),
    }));

    if (attachments?.length) {
      body.attachments = attachments;
    }

    return { id: await this.sendEmail(body, providerData.idempotency_key) };
  }

  protected async buildContent(
    notification: ProviderSendNotificationDTO,
  ): Promise<Partial<ResendSendEmailBody>> {
    const { content, template: name } = notification;
    const data = notification.data ?? {};

    if (content?.html || content?.text) {
      if (!content.subject) {
        throw new MedusaError(
          MedusaError.Types.INVALID_DATA,
          "Resend: a notification with `content` needs `content.subject`",
        );
      }

      return {
        subject: content.subject,
        ...(content.html ? { html: content.html } : {}),
        ...(content.text ? { text: content.text } : {}),
      };
    }

    const template = Object.prototype.hasOwnProperty.call(this.templates_, name)
      ? this.templates_[name]
      : undefined;

    if (template) {
      const props = { ...data, theme: this.theme_ };

      return {
        subject: content?.subject || subjectOf(template, props),
        ...(await renderTemplate(template, props)),
      };
    }

    return {
      ...(content?.subject ? { subject: content.subject } : {}),
      template: { id: name, variables: data },
    };
  }

  protected async sendEmail(
    body: ResendSendEmailBody,
    idempotencyKey?: string,
  ): Promise<string | undefined> {
    const apiUrl = (this.options_.apiUrl || "https://api.resend.com").replace(
      /\/$/,
      "",
    );

    const response = await fetch(`${apiUrl}/emails`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.options_.apiKey}`,
        "Content-Type": "application/json",
        ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
      },
      body: JSON.stringify(body),
    });

    const result = (await response.json().catch(() => ({}))) as {
      id?: string;
      message?: string;
    };

    if (!response.ok) {
      this.logger_.error(
        `Resend: sending an email to ${body.to.join(", ")} failed with ${response.status}: ${result.message ?? "unknown error"}`,
      );

      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        `Resend ${response.status}: ${result.message ?? "unknown error"}`,
      );
    }

    return result.id;
  }
}

const pick = <T extends object, K extends keyof T>(
  source: T,
  keys: readonly K[],
): Partial<Pick<T, K>> =>
  Object.fromEntries(
    keys.flatMap((k) => (source[k] === undefined ? [] : [[k, source[k]]])),
  ) as Partial<Pick<T, K>>;

const subjectOf = (
  template: ResendEmailTemplate,
  data: Record<string, unknown>,
) =>
  typeof template.subject === "function"
    ? template.subject(data)
    : template.subject;

// The renderer loads on the first React Email template, so apps that only use Resend
// templates or `content` don't pay for it.
const renderTemplate = async (
  template: ResendEmailTemplate,
  data: Record<string, unknown>,
) => {
  const [{ createElement }, { render }] = await Promise.all([
    import("react"),
    import("@react-email/render"),
  ]);

  const element = createElement(template.component, data);

  return {
    html: await render(element),
    text: await render(element, { plainText: true }),
  };
};

export default ResendNotificationProviderService;
