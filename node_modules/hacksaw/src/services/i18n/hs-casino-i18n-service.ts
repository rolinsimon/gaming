import { registry } from '@kumu/registry/registry';
import { AssetService } from '@kumu/services/assets/asset-service';
import { i18nService } from '@kumu/services/i18n/i18n-service';
import { Log } from '@kumu/utils';

export class HacksawCasinoI18nService extends i18nService {
  protected hacksawTranslations: any;

  public override async init(): Promise<void> {
    this.assets = registry.getService(AssetService);

    const casinoInitialised = this.initHacksawCasinoI18n();
    if (casinoInitialised) {
      Log.d('[HacksawCasinoI18nService] initialised');
    } else {
      Log.w('[HacksawCasinoI18nService] not initialised');
    }
  }

  public override get(key: string, replacements: Record<string, string>): string {
    const game = this.hacksawTranslations.game(key, null, replacements);
    if (new RegExp(`{${key}}`).test(game) === false) {
      return game;
    }
    return this.hacksawTranslations.ui(key, null, replacements);
  }

  protected override async initi18nJson(): Promise<void> {
    // nothing
  }

  protected initHacksawCasinoI18n(): boolean {
    this.hacksawTranslations =
      window.hacksawCasino?.Translation;
    return !!this.hacksawTranslations;
  }
}