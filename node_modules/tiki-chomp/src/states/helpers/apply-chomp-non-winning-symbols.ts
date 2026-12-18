import { ReelsComponent } from '@kumu/components/reels/reels-component';
import { KumuReelType } from '@kumu/components/reels/reels-props';
import { registry } from '@kumu/registry/registry';
import { randomRangeInt } from '@kumu/utils';

export function applyChompNonWinningSymbols(): void {
  const reels = registry.getComponent(ReelsComponent);
  const nonWinningReels = reels.getNonWinningReels();
  if (!nonWinningReels.length) {
    return;
  }

  const nonWinningReel =
    nonWinningReels[randomRangeInt(0, nonWinningReels.length - 1)];
  reels.setSymbols([
    ...nonWinningReel[KumuReelType.BoosterBeltReel],
    ...nonWinningReel[KumuReelType.StandardReel],
  ]);
}
