import { IBoosterBeltReelsProps } from '@kumu/components/reels/reels-props';
import { BaseReels } from '@kumu/components/reels/reels/base/base-reels';
import { BoosterBeltReel } from '@kumu/components/reels/reels/booster-belt/booster-belt-reel';

export class BoosterBeltReels<
  R extends BoosterBeltReel = BoosterBeltReel,
  P extends IBoosterBeltReelsProps = IBoosterBeltReelsProps,
> extends BaseReels<R, P> {
  // ..
}
