import { registry } from '@kumu/registry/registry';
import { KumuCardWin } from '@kumu/services/comms/data/wins/kumu-card-win';
import { KumuPackLuckWin } from '@kumu/services/comms/data/wins/kumu-pack-luck-win';
import { Financial } from '@kumu/services/game-settings/financial';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { IShowWinsStateProps } from '@kumu/services/services-interfaces';
import { State } from '@kumu/services/state/state';

export class PackLuckCardState extends State<IShowWinsStateProps> {
  protected financial: Financial;
  protected cardWins: KumuCardWin[];
  protected packLuckWin: KumuPackLuckWin;

  constructor(props: IShowWinsStateProps) {
    super(props);

    const gameSettings = registry.getService(GameSettingsService);

    this.financial = gameSettings.getFinancial();
  }

  public async onEnter(): Promise<void> {
    const wager = this.getCurrentWagerResponse();
    const currentSpin = wager.getCurrentSpin();

    this.cardWins = currentSpin.wins.filter(
      (win) => win instanceof KumuCardWin,
    );
    this.packLuckWin = currentSpin.wins.filter(
      (win) => win instanceof KumuPackLuckWin,
    )[0];

    if (this.cardWins.length !== 0) {
      if (this.packLuckWin === undefined) {
        await this.animationAdapter.animateCardLuck(
          this.cardWins.map((cardWin) => cardWin.result),
        );
      } else {
        await this.animationAdapter.animatePackLuck(
          this.packLuckWin,
          this.cardWins.map((cardWin) => cardWin.result),
        );
      }
      await this.updatesAfterPackLuck();
    }

    this.complete();
  }

  protected async updatesAfterPackLuck(): Promise<void> {
    return Promise.resolve();
  }
}
