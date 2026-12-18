import { IStandardReelsProps } from '@kumu/components/reels/reels-props';
import { BaseReels } from '@kumu/components/reels/reels/base/base-reels';
import { StandardReel } from '@kumu/components/reels/reels/standard/standard-reel';

export class StandardReels<
  R extends StandardReel = StandardReel,
  P extends IStandardReelsProps = IStandardReelsProps,
> extends BaseReels<R, P> {
}
