import { IBaseReelProps } from '@kumu/components/reels/reels-props';
import { BaseReel } from '@kumu/components/reels/reels/base/base-reel';
import { ReelState } from '@kumu/components/reels/state/reel-state';
import { IDecellerateReelStateProps } from '@kumu/components/reels/state/spin-machine-props';
import { registry } from '@kumu/registry/registry';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { BaseReelEvent } from '@kumu/services/services-enums';

export class DecellerateReelState extends ReelState<IDecellerateReelStateProps> {
  constructor(
    props: IDecellerateReelStateProps,
    reel: BaseReel<IBaseReelProps>,
  ) {
    super(props, reel);
    const gameSettingsService = registry.getService(GameSettingsService);
    this.spinBehavior = gameSettingsService.getSpinBehavior();
  }

  public async onEnter(): Promise<void> {
    await super.onEnter();

    const wagerResponse = this.reel.getWagerResponse();
    const { type, index } = this.reel.getInfo();
    const { stopIndex, symbols } = wagerResponse
      .getCurrentSpin()
      .getStopsAndSymbolsForReel(type, index);

    const reversed = symbols.slice().reverse();

    const properties = this.getAnimProps();
    const { delay, moveBy, ease, duration } = properties;

    const reelStrip = this.reel.getReelStrip();
    if (delay !== 0) {
      await this.abortGroup.delay(delay);
    }

    const handler = async ({ reel }: { reel: BaseReel }) => {
      if (reel !== this.reel) {
        return;
      }
      this.events.router.off(BaseReelEvent.onReelSplicedSymbols, handler);

      this.reel.setSpinSpeed(0);

      reelStrip.setIndex(stopIndex - reversed.length);
      reelStrip.setResultSymbols(reversed);

      await this.abortGroup.chain([
        () => this.reel.moveBy(moveBy, duration, ease),
      ]);

      this.complete();
    };

    this.events.router.on(BaseReelEvent.onReelSplicedSymbols, handler);
  }
}