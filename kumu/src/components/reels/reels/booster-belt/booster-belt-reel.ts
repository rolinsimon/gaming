import gsap from 'gsap';
import { MotionPathPlugin } from 'gsap/all';
import { Point } from 'pixi.js';

import {
  IBoosterBeltReelProps,
  IReelDirectionMutator,
  KumuReelType,
} from '@kumu/components/reels/reels-props';
import { BaseReel } from '@kumu/components/reels/reels/base/base-reel';
import { ReelStrip } from '@kumu/components/reels/reelsets/reel-strip';
import {
  ISymbolPropsMap,
  StandardSymbol,
} from '@kumu/components/reels/symbol/standard-symbol';
import { BaseReelEvent } from '@kumu/services/services-enums';

export class BoosterBeltReel extends BaseReel<
  IBoosterBeltReelProps,
  StandardSymbol
> {
  constructor(
    props: IBoosterBeltReelProps,
    strip: ReelStrip,
    symbolProps: ISymbolPropsMap,
  ) {
    super(props, strip, symbolProps);
    gsap.registerPlugin(MotionPathPlugin);
  }

  /**
   * @override
   */
  protected calcSymbolPosition(
    index: number,
    distance: number = 0,
  ): { position: Point; next: IReelDirectionMutator } {
    const { symbolsRoot, symbolsStagger } = this.properties;
    const { total, next } = this.calcSymbolMutations(index);
    const position = new Point(
      symbolsRoot.x +
        symbolsStagger.x * total.x +
        symbolsStagger.x * (distance * next.x),
      symbolsRoot.y +
        symbolsStagger.y * total.y +
        symbolsStagger.y * (distance * next.y),
    );
    return { position, next };
  }

  /**
   * Indices outside of `beltMutations` (e.g. cascade staging slots beyond
   * the bleed) are extrapolated along the first / last belt direction.
   *
   * @override
   */
  protected calcSymbolMutations(index: number): {
    total: IReelDirectionMutator;
    next: IReelDirectionMutator;
  } {
    const { beltMutations, windowIndex } = this.properties;
    const mutIndex = Math.floor(index) + windowIndex;
    const clampedIndex = Math.min(
      Math.max(mutIndex, 0),
      beltMutations.length - 1,
    );
    const prevMutations = beltMutations.slice(0, clampedIndex + 1);
    const reducerFn = this.moduloFactor < 0 ? 'reduceRight' : 'reduce';
    let last = { x: 0, y: 0 };

    const total = prevMutations[`${reducerFn}`](
      (prev, curr, indx) => {
        if (indx === clampedIndex) {
          last = curr;
        }
        return { x: prev.x + curr.x, y: prev.y + curr.y };
      },
      { x: 0, y: 0 },
    );

    const overflow = mutIndex - clampedIndex;
    if (overflow !== 0) {
      const direction =
        overflow < 0
          ? this.getBeltStartDirection()
          : this.getBeltEndDirection();
      total.x += direction.x * overflow;
      total.y += direction.y * overflow;
      return { total, next: direction };
    }

    const nextIndx = this.moduloFactor < 0 ? mutIndex : mutIndex + 1;
    const next = beltMutations[nextIndx] || last;

    return { total, next };
  }

  /**
   * Direction the belt travels as it leaves its first slot
   */
  protected getBeltStartDirection(): IReelDirectionMutator {
    const { beltMutations } = this.properties;
    return beltMutations.find((m) => m.x || m.y) || { x: 0, y: 0 };
  }

  /**
   * Direction the belt travels as it enters its last slot
   */
  protected getBeltEndDirection(): IReelDirectionMutator {
    const { beltMutations } = this.properties;
    for (let i = beltMutations.length - 1; i >= 0; i--) {
      const { x, y } = beltMutations[i];
      if (x || y) {
        return beltMutations[i];
      }
    }
    return { x: 0, y: 0 };
  }

  /**
   * @override
   */
  protected async cascadeSymbolsIn(
    durationPerSymbol: number = 0.5,
    ease: gsap.EaseString = 'none',
  ): Promise<void> {
    const { windowBleed } = this.properties;
    const promises: Promise<void>[] = [];

    for (let i = this.symbols.length - 1; i >= 0; i--) {
      const symbol = this.symbols[i];

      const wTo = i - windowBleed;
      const wFrom = symbol.getWindowIndex();
      const { position: targetPos } = this.calcSymbolPosition(wTo);

      const xDiff = targetPos.x - symbol.x;
      const yDiff = targetPos.y - symbol.y;

      if (xDiff || yDiff) {
        const wDiff = Math.abs(wTo - wFrom);
        const duration = durationPerSymbol * wDiff;
        promises.push(
          this.moveSymbolThrough(symbol, wFrom, wTo, duration, ease),
        );
      }
    }

    this.events.router.emit(BaseReelEvent.onReelCascadeStarting);
    this.events.router.emit(BaseReelEvent.onReelCascadeStarted, this.getId());

    await Promise.all(promises);

    this.events.router.emit(BaseReelEvent.onReelCascadeComplete, this.getId());
  }

  /**
   * Move a specific symbol through a path of positions
   * along the window indices of the reel using the
   * gsap `motionPath` plugin.
   *
   * See {@link https://gsap.com/docs/v3/Plugins/MotionPathPlugin/}
   *
   * @override
   */
  public moveSymbolThrough(
    symbol: StandardSymbol,
    wFrom: number,
    wTo: number,
    duration: number = 1,
    ease: gsap.EaseString = 'none',
    curviness: number = 0,
    moduloEaseFunc: gsap.EaseFunction = gsap.parseEase('power3.inOut'),
  ): Promise<void> {
    return new Promise((resolve: () => void) => {
      const path = this.calcSymbolPath(wFrom, wTo);
      const segmentCount = path.length - 1;
      const tweenObj = { pathProgress: 0 };
      symbol.position.set(path[0].x, path[0].y);

      if (segmentCount <= 0) {
        symbol.setWindowIndex(wTo);
        resolve();
        return;
      }

      // GSAP owns the curved path; we manually drive progress per belt slot.
      const motionTween = gsap.to(symbol.position, {
        motionPath: {
          path,
          type: 'catmullrom',
          curviness,
        },
        duration: 1,
        ease: 'none',
        paused: true,
        immediateRender: false,
      });

      gsap.to(tweenObj, {
        pathProgress: segmentCount,
        duration: duration / gsap.globalTimeline.timeScale(),
        ease,
        onUpdate: () => {
          const pathProgress = Math.min(tweenObj.pathProgress, segmentCount);
          const segmentIndex = Math.min(
            Math.floor(pathProgress),
            segmentCount - 1,
          );
          const segmentProgress = pathProgress - segmentIndex;
          const from = path[segmentIndex];
          const to = path[segmentIndex + 1] || from;
          // Ease each segment so symbols get pulled into every belt section using our modulo ease function.
          const easedFactor = moduloEaseFunc(segmentProgress);
          const modFacXY = from.x !== to.x ? -easedFactor : easedFactor;
          const motionProgress = (segmentIndex + easedFactor) / segmentCount;

          this.events.router.emit(
            BaseReelEvent.onReelSymbolModuloFactorUpdate,
            {
              data: {
                position: {
                  reelType: KumuReelType.BoosterBeltReel,
                  reelIndex: 0,
                  symbolIndex: wTo,
                },
                moduloFactor: modFacXY,
              },
            },
          );
          motionTween.progress(motionProgress);
        },
        onComplete: () => {
          const targetPos = path[path.length - 1];
          motionTween.progress(1).kill();
          symbol.position.set(targetPos.x, targetPos.y);
          symbol.setWindowIndex(wTo);
          const info = this.getInfo();
          this.events.router.emit(BaseReelEvent.onReelSymbolLanding, {
            reelType: info.type,
            reelIndex: info.index,
            symbolId: symbol.getId(),
            newSymbol: this.newCascadeSymbols.includes(symbol.getId()),
            hasMoved: true,
            wToIndex: wTo,
          });
          resolve();
        },
      });
    });
  }
}
