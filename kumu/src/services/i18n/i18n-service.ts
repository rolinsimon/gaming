import axios,{ AxiosResponse } from 'axios';

import { registry } from '@kumu/registry/registry';
import { AssetService } from '@kumu/services/assets/asset-service';
import { BaseService } from '@kumu/services/base-service';
import { LocalisationService } from '@kumu/services/localisation/localisation-service';
import { Log } from '@kumu/utils';

export class i18nService extends BaseService {
  protected assets: AssetService;
  protected localisation: LocalisationService;
  protected i18ns: Record<string, string>;

  public async init(): Promise<void> {
    this.assets = registry.getService(AssetService);
    this.localisation = registry.getService(LocalisationService);
    await this.initi18nJson();
  }

  public get(key: string, replacement: Record<string, string> = {}): string {
    if (!this.i18ns || typeof this.i18ns !== 'object') {
      Log.throw(
        `[i18nService] i18ns not initialized. Key '${key}' cannot be translated`
      );
    }
    if (!(key in this.i18ns)) {
      Log.w(`[i18nService] Key '${key}' cannot be translated`);
      return key;
    }
    let i18nStr = this.i18ns[key];
    // eslint-disable-next-line no-useless-escape
    i18nStr = i18nStr.replace( /[\[\[|\]\]|{{|}}]/g, '' );
    i18nStr = i18nStr.replace(
      /:([A-Za-z_][A-Za-z0-9_]*)/g,
      (fullMatch, varName) => {
      if (Object.prototype.hasOwnProperty.call(replacement, varName)) {
        return String(replacement[varName]);
      }
      return fullMatch;
    });
    return i18nStr;
  }

  protected async initi18nJson(): Promise<void> {
    const src = this.assets
      .i18nSrc(this.localisation.localeString.toLowerCase());
    try {
      const response: AxiosResponse<{
        game: Record<string, string>;
        external?: Record<string, string>;
      }> = await axios.get(src);
      this.i18ns = {
        ...(response.data.external ?? {}),
        ...response.data.game,
      };
    } catch (error) {
      Log.throw(
        `Error loading '${this.localisation.localeString}' translations. ${error}`
      );
    }
  }
}
