import { DefaultAnimationAdapter } from '@kumu/components/animation-adapter/default-animation-adapter';
import { ReelState } from '@kumu/components/reels/state/reel-state';
import { IStopReelStateProps } from '@kumu/components/reels/state/spin-machine-props';
import { KumuSymbolBehaviour } from '@kumu/components/reels/symbol/symbol-props';
import { registry } from '@kumu/registry/registry';
import { BaseReelEvent } from '@kumu/services/services-enums';

export class StopReelState extends ReelState<IStopReelStateProps> {
  protected animations: DefaultAnimationAdapter =
    registry.getComponent(DefaultAnimationAdapter);

  public async onEnter(): Promise<void> {
    await super.onEnter();

    const { duration, ease } = this.getAnimProps();

    const reelInfo = this.reel.getInfo();
    const symbols = this.reel.getSymbols(
      reelInfo.landingSymbolStartIndex,
      reelInfo.landingSymbolEndIndex,
      false,
    );
    const arrSymIds = symbols.map((symbol) => symbol.getProperties().id);
    arrSymIds.forEach((symbolId: string, key: number) => {
      this.events.router.emit(BaseReelEvent.onReelSymbolLanding, {
        reelType: reelInfo.type,
        reelIndex: reelInfo.index,
        symbolId: symbolId,
        newSymbol: true,
        wToIndex: key,
        hasMoved: true,
      });
      const position = {
        symbolId,
        multiplier: 0,
        position: {
          reelType: reelInfo.type,
          reelIndex: reelInfo.index,
          symbolIndex: key,
          symbolId,
        },
      };
      void this.animations
        .symbolExecuteBehaviour(position, KumuSymbolBehaviour.LAND)
        .then(() =>
          this.animations.symbolExecuteBehaviour(
            position,
            KumuSymbolBehaviour.IDLE,
          ),
        );
    });
    await this.abortGroup.chain([() => this.reel.moveTo(0, duration, ease)]);

    if (this.reel.isAnticipating()) {
      const wager = this.reel.getWagerResponse();
      if (!wager.hasMoreCascades() || wager.getFreeSpinsAwarded()) {
        this.reel.anticipateComplete();
      }
    }

    this.complete();
  }
}
