import { ReelStrip } from '@kumu/components/reels/reelsets/reel-strip';
import { IReelSet } from '@kumu/services/comms/schema/response/kumu-init-response-data-schema';
import { randomRangeInt } from '@kumu/utils';

export class ReelSets {
  protected map: Map<string, ReelStrip[]> = new Map();

  public add(key: string, reelSet: IReelSet): void {
    const strips = reelSet.reels.map((reel, index) => {
      const strip = new ReelStrip(reel, 0, reel);
      if (!isNaN(reelSet.reelStopIndexes?.at(index))) {
        strip.setIndex(index);
      } else {
        strip.setIndex(randomRangeInt(0, reel.length - 1));
      }
      return strip;
    });
    this.map.set(key, strips);
  }

  public get(key: string): ReelStrip[] {
    return this.map.get(key);
  }
}
