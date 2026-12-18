import { IStandardReelProps } from '@kumu/components/reels/reels-props';
import { BaseReel } from '@kumu/components/reels/reels/base/base-reel';
import { StandardSymbol } from '@kumu/components/reels/symbol/standard-symbol';

/**
 * The reel class handles all the display and movement of
 * the symbols within it.
 */
export class StandardReel extends BaseReel<
  IStandardReelProps,
  StandardSymbol
> {}
