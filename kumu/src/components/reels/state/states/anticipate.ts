import { ReelsComponent } from '@kumu/components/reels/reels-component';
import { IBaseReelProps } from '@kumu/components/reels/reels-props';
import { BaseReel } from '@kumu/components/reels/reels/base/base-reel';
import { ReelState } from '@kumu/components/reels/state/reel-state';
import { IAnticipateReelStateProps } from '@kumu/components/reels/state/spin-machine-props';
import { SpinReelStates } from '@kumu/components/reels/state/spin-reel-states';
import { registry } from '@kumu/registry/registry';
import {
  BaseReelEvent,
  SpinReelStatesEvent,
} from '@kumu/services/services-enums';

export class AnticipateReelState extends ReelState<IAnticipateReelStateProps> {
  protected reelsComponent: ReelsComponent;
  constructor(
    props: IAnticipateReelStateProps,
    reel: BaseReel<IBaseReelProps>,
  ) {
    super(props, reel);
    this.reelsComponent = registry.getComponent(ReelsComponent);
  }

  public async onEnter(): Promise<void> {
    await super.onEnter();

    const wagerResponse = this.reel.getWagerResponse();
    const { type, index, windowBleed, windowSize } = this.reel.getInfo();
    const { stopIndex, symbols } = wagerResponse
      .getCurrentSpin()
      .getStopsAndSymbolsForReel(type, index);

    const reversed = symbols.slice().reverse();
    const properties = this.getAnimProps();
    const { delay, moveBy, ease, duration } = properties;

    const reelStrip = this.reel.getReelStrip();

    const symSeqArr = [
      ...new Array(moveBy - windowBleed - windowSize)
        .fill(null)
        .map(() => reelStrip.getRandomWeightedSymbol()),
      ...reversed,
    ];

    const reelsArray = registry.getComponent(ReelsComponent).getReelsArray();
    const thisReelIndex = reelsArray.findIndex(
      (r: BaseReel) => r === this.reel,
    );
    const prevReel = reelsArray[thisReelIndex - 1];

    const onSplicedSymbolsHandler = async ({ reel }: { reel: BaseReel }) => {
      if (reel !== this.reel) {
        return;
      }
      this.events.router.off(
        BaseReelEvent.onReelSplicedSymbols,
        onSplicedSymbolsHandler,
      );

      this.reel.setSpinSpeed(0);

      reelStrip.setIndex(stopIndex - reversed.length);
      reelStrip.setResultSymbols(symSeqArr);

      await this.abortGroup.chain([
        () => this.reel.moveBy(moveBy, duration, ease),
      ]);

      this.complete();
    };

    const onEndHandler = async (states: SpinReelStates) => {
      if (states.getReel() === prevReel) {
        this.events.router.off(SpinReelStatesEvent.onEnd, onEndHandler);
        if (delay !== 0) {
          await this.abortGroup.delay(delay);
        }
        this.reel.anticipateStart();
        this.events.router.on(
          BaseReelEvent.onReelSplicedSymbols,
          onSplicedSymbolsHandler,
        );
      }
    };

    this.events.router.on(SpinReelStatesEvent.onEnd, onEndHandler);
  }
}
