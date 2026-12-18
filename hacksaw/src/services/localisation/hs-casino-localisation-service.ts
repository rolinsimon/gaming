import { registry } from '@kumu/registry/registry';
import { LocalisationService } from '@kumu/services/localisation/localisation-service';
import { HacksawCasino } from '@hacksaw/schema/hs-casino-schema';
import { HacksawCasinoEventsService } from '@hacksaw/services/events/hs-casino-events-service';

export class HacksawCasinoLocalisationService extends LocalisationService {
  protected hsEvents: HacksawCasinoEventsService;
  protected initData: HacksawCasino.Init.InitData;

  public override async init(): Promise<void> {
    this.hsEvents = registry.getService(HacksawCasinoEventsService);
    this.urlSearchParams = new URLSearchParams(window.location.search);
    this.initData = this.hsEvents.getInitData();
    this.initLocale();
  }

  public override toCurrency(amount: number, shortFormat?: boolean, symbolOverride?: string, nameAsSymbolFallback?: boolean): string {
    const amt = (amount * 100).toFixed(0);
    return window.hacksawCasino.MoneyHelper.toCurrency(amt, shortFormat, symbolOverride, nameAsSymbolFallback);
  }

  public override toMoney(amount: number): string {
    const amt = (amount * 100).toFixed(0);
    return window.hacksawCasino.MoneyHelper.toMoney(amt);
  }

  protected override initLocale(): void {
    const [lang, region] = this.initData.language.split('-');
    this.locale = new Intl.Locale(lang, { script: 'Latn', region });
  }
}