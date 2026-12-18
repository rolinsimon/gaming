import { ReelsComponent } from '@kumu/components/reels/reels-component';
import { KumuReelType } from '@kumu/components/reels/reels-props';
import { registry } from '@kumu/registry/registry';
import { OutgoingVendorEvent } from '@kumu/services/services-enums';
import { IStateProps } from '@kumu/services/services-interfaces';
import { State } from '@kumu/services/state/state';
import { randomRangeInt } from '@kumu/utils/number';

export interface ISetNonWinningReelsStateProps extends IStateProps {
  featureCompleteEvents?: boolean;
}

export class SetNonWinningReelsState extends State<ISetNonWinningReelsStateProps> {
  public async onEnter(): Promise<void> {
    const reels = registry.getComponent(ReelsComponent);
    const nonWinningReels = reels.getNonWinningReels();
    const rndInt = randomRangeInt(0, nonWinningReels.length - 1);

    const { featureCompleteEvents } = this.properties;
    if (featureCompleteEvents) {
      const wager = this.getCurrentWagerResponse();
      this.eventsService.router.emit(OutgoingVendorEvent.onFeatureExit, {
        featureName: wager.getCurrentFeatureId(),
      });
    }

    const nonWinningReel = nonWinningReels[rndInt];
    const symbols: string[][] = [
      ...nonWinningReel[KumuReelType.BoosterBeltReel],
      ...nonWinningReel[KumuReelType.StandardReel],
    ];
    reels.setSymbols(symbols);

    this.complete();
  }
}
