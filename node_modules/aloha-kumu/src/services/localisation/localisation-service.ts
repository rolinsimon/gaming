import { registry } from '@kumu/registry/registry';
import { BaseService } from '@kumu/services/base-service';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { GameSettingCookiesName } from '@kumu/services/services-enums';

export class LocalisationService extends BaseService {
  protected locale: Intl.Locale;
  protected currencyCode: string;
  protected urlSearchParams: URLSearchParams;
  protected currencyFormatter: Intl.NumberFormat;
  protected moneyFormatter: Intl.NumberFormat;
  protected gameSettingsService: GameSettingsService;

  public async init(): Promise<void> {
    this.urlSearchParams = new URLSearchParams(window.location.search);
    this.gameSettingsService = registry.getService(GameSettingsService);
    this.initCurrency();
    this.initLocale();
  }

  public get language(): string {
    return this.locale.language;
  }

  public get region(): string {
    return this.locale.region;
  }

  public get currency(): string {
    return this.currencyCode;
  }

  public get localeString(): string {
    return `${this.language}-${this.region}`;
  }

  public toCurrency(amount: number): string {
    return this.currencyFormatter.format(amount);
  }

  public toMoney(amount: number): string {
    return this.moneyFormatter.format(amount);
  }

  protected initCurrency(): void {
    this.currencyCode = this.urlSearchParams.get('currency') || 'EUR';
  }

  protected initLocale(): void {
    const localeStr =
      this.gameSettingsService.getSetting(GameSettingCookiesName.language) ??
      (this.urlSearchParams.get('lang') || 'en-us');
    const [lang, region] = localeStr.split('-');
    this.locale = new Intl.Locale(lang, { script: 'Latn', region });
    this.initFormatters();
  }

  protected initFormatters(): void {
    this.currencyFormatter = Intl.NumberFormat(this.localeString, {
      style: 'currency',
      currency: this.currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    this.moneyFormatter = Intl.NumberFormat(this.localeString, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
}
