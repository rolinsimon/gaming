import gsap from 'gsap';

import { IBaseReelProps } from '@kumu/components/reels/reels-props';
import { BaseReel } from '@kumu/components/reels/reels/base/base-reel';
import { ReelState } from '@kumu/components/reels/state/reel-state';
import { IAccellerateReelStateProps } from '@kumu/components/reels/state/spin-machine-props';

export class AccellerateReelState extends ReelState<IAccellerateReelStateProps> {
  protected tween: gsap.core.Tween;
  protected isInturrupted: boolean;

  constructor(
    props: IAccellerateReelStateProps,
    reel: BaseReel<IBaseReelProps>,
  ) {
    super(props, reel);
  }

  public async onEnter(): Promise<void> {
    this.isInturrupted = false;
    await super.onEnter();

    const properties = this.getAnimProps();
    const { delay, from, to, ease, duration } = properties;
    const tweenObj = { speed: from };
    this.tween = gsap.to(tweenObj, {
      speed: to,
      delay,
      duration,
      ease,
      onUpdate: () => {
        if (this.isInturrupted === true) {
          this.tween?.kill();
        } else {
          this.reel.setSpinSpeed(tweenObj.speed);
        }
      },
      onComplete: () => this.complete(),
    });
  }

  public async onInturrupt(): Promise<void> {
    this.tween?.kill();
    this.isInturrupted = true;
    return super.onInturrupt();
  }
}
