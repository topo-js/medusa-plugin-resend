import {
  resolvePluginOptions,
  type ResendPluginOptions,
  type ResolvedResendPluginOptions,
} from "../../utils/options";

/**
 * Holds the plugin's options for its subscribers and workflows: Medusa passes a plugin's options
 * to its modules, not to its subscribers. No data models, so no tables or migrations.
 */
export default class ResendEmailsModuleService {
  protected readonly options_: ResolvedResendPluginOptions;

  constructor(_container: unknown, options: ResendPluginOptions = {}) {
    this.options_ = resolvePluginOptions(options);
  }

  async getOptions(): Promise<ResolvedResendPluginOptions> {
    return this.options_;
  }
}
