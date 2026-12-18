import { registry } from '@kumu/registry/registry';
import { CommsService } from '@kumu/services/comms/comms-service';
import { Financial } from '@kumu/services/game-settings/financial';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { BuyBonusFeature } from '@kumu/services/services-interfaces';
import { StateService } from '@kumu/services/state/state-service';

export class BuyBonus {
  private selectedBonusIndex: number;
  private financial: Financial;
  protected stateService: StateService;
  protected commsService: CommsService;
  protected bonuses: BuyBonusFeature[] = [
    {
      name: 'default-feature-1',
      description: 'default-description',
      price: 9.99,
      initNameResponse: '',
      texture_name: 'TM Money_Belt_Logo copy',
    },
    {
      name: 'default-feature-2',
      description: 'default-description',
      price: 49.99,
      initNameResponse: '',
      texture_name: 'TM Money_Belt_Logo copy',
    },
    {
      name: 'default-feature-3',
      description: 'default-description',
      price: 99.99,
      initNameResponse: '',
      texture_name: 'TM Money_Belt_Logo copy',
    },
  ];

  constructor(protected gameSettingsService: GameSettingsService) {
    this.selectedBonusIndex = 0;
    this.financial = this.gameSettingsService.getFinancial();
    this.stateService = registry.getService(StateService);
    this.commsService = registry.getService(CommsService);
  }

  public initPriceFromData(buyBonusDatas: BuyBonusFeature[]) {
    this.bonuses.forEach((feature: BuyBonusFeature) => {
      const bonus = buyBonusDatas.find(
        (bonus) => feature.initNameResponse === bonus.name
      );
      if (bonus) {
        feature.price = bonus.price / 10;
      }
    });
  }

  public setGameBonuses(gameBonuses: BuyBonusFeature[]): void {
    this.bonuses = gameBonuses.map((bonus: BuyBonusFeature) => {
      return {
        ...bonus,
        price: (bonus.price ?? 0) / 10,
      };
    });
  }

  public getCurrentPrice(): number {
    return this.financial.getTotalBet() * this.getCurrentFeatureAmount();
  }

  public getBonuses(): BuyBonusFeature[] {
    return this.bonuses;
  }

  public setCurrentFeatureIndex(newPosition: number): void {
    this.selectedBonusIndex = newPosition;
  }

  public getCurrentFeatureIndex(): number {
    return this.selectedBonusIndex;
  }

  public getCurrentFeatureInitName(): string {
    return this.bonuses[this.selectedBonusIndex].initNameResponse;
  }

  public getCurrentFeatureAmount(): number {
    return this.bonuses[this.selectedBonusIndex].price;
  }
}
