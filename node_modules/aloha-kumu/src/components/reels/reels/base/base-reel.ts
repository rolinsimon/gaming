import gsap from 'gsap';
import { Container, Point } from 'pixi.js';

import { DefaultAnimationAdapter } from '@kumu/components/animation-adapter/default-animation-adapter';
import {
  IBaseReelProps,
  IReelDirectionMutator,
  ReelDirection,
} from '@kumu/components/reels/reels-props';
import { IReelInfos } from '@kumu/components/reels/reels/reel-infos';
import { ReelStrip } from '@kumu/components/reels/reelsets/reel-strip';
import { SpinReelStates } from '@kumu/components/reels/state/spin-reel-states';
import {
  ISymbolPropsMap,
  StandardSymbol,
} from '@kumu/components/reels/symbol/standard-symbol';
import { registry } from '@kumu/registry/registry';
import { AssetService } from '@kumu/services/assets/asset-service';
import { CanvasService } from '@kumu/services/canvas/canvas-service';
import { KumuWagerResponse } from '@kumu/services/comms/data/kumu-wager-response';
import { EventsService } from '@kumu/services/events/events-service';
import { BaseReelEvent } from '@kumu/services/services-enums';
import { deepMerge } from '@kumu/utils';

/**
 * The reel class handles all the display and movement of the
 * symbols within it.
 *
 * Reels are 'moved' using `moduloFactor`, which describes
 * the distance between the symbols root positions, and where
 * they currently reside. e.g. `moduloFactor = 0.5` would
 * mean the reel symbols are currently halfway between root
 * positions.
 *
 * After each symbol position update, if `moduloFactor >= 1.0`,
 * this means the symbols have reached or passed the next
 * symbols root position, resulting in a splice and the modulo
 * factor being reduced by 1 to keep the strcuture of the reel
 */
export class BaseReel<
  P extends IBaseReelProps = IBaseReelProps,
  S extends StandardSymbol = StandardSymbol,
> extends Container {
  /** EventsService {@link EventsService}*/
  protected events: EventsService;
  protected animationAdapter: DefaultAnimationAdapter;
  protected assets: AssetService;
  protected properties: P;
  protected reelStrip: ReelStrip;
  protected symbolProps: ISymbolPropsMap;
  protected symbols: S[];
  protected moduloFactor: number;
  protected moduloDelta: number;
  protected moduloDeltaTween: gsap.core.Tween;
  protected spinning: boolean;
  protected cascading: boolean;
  protected states: SpinReelStates;
  protected wagerResponse: KumuWagerResponse;
  protected newCascadeSymbols: string[];
  protected isAntic: boolean;

  constructor(props: P, strip: ReelStrip, symbolProps: ISymbolPropsMap) {
    super({ label: props.label });
    this.events = registry.getService(EventsService);
    this.properties = props;
    this.reelStrip = strip;
    this.symbolProps = symbolProps;
    this.symbols = [];
    this.moduloFactor = 0;
    this.moduloDelta = 0;
    this.spinning = false;
    this.cascading = false;
    this.isAntic = false;

    this.states = new SpinReelStates(this);

    this.assets = registry.getService(AssetService);

    this.animationAdapter = registry.getComponent(DefaultAnimationAdapter);

    this.position.set(this.properties.x, this.properties.y);

    this.createSymbols();

    registry.getService(CanvasService).addTickerCallback(() => this.update());
  }

  public getId(): string {
    const info = this.getInfo();
    return `${info.type}_${info.index}`;
  }

  public getInfo(): IReelInfos {
    return {
      type: this.properties.type,
      index: this.properties.index,
      windowSize: this.properties.windowSize,
      windowBleed: this.properties.windowBleed,
      windowIndex: this.properties.windowIndex,
      landingSymbolStartIndex: this.getLandingSymbolStartIndex(),
      landingSymbolEndIndex: this.getLandingSymbolEndIndex(),
      hiddenIncomingSymbolCount: this.properties.hiddenIncomingSymbolCount,
      anticipationAllowed: this.properties.anticipationAllowed,
    };
  }

  /** Raw index of the first visible symbol, past the leading bleed. */
  public getLandingSymbolStartIndex(): number {
    return this.properties.windowBleed;
  }

  /** Raw index after the last visible symbol (exclusive). */
  public getLandingSymbolEndIndex(): number {
    return this.properties.windowBleed + this.properties.windowSize;
  }

  /**
   * Sets the reel strip and current position on that strip
   * @param strip - Strip of symbols to pull from during splices
   * @param index - Current index from where the reel is splicing
   */
  public setReelStrip(strip: ReelStrip, index?: number): void {
    this.reelStrip = strip;
    if (!isNaN(index)) {
      this.reelStrip.setIndex(index);
    }
  }

  public getReelStrip(): ReelStrip {
    return this.reelStrip;
  }

  public setSpinning(spinning: boolean): void {
    this.spinning = spinning;
  }

  public isSpinning(): boolean {
    return this.spinning;
  }

  public isCascading(): boolean {
    return this.cascading;
  }

  public getStates(): SpinReelStates {
    return this.states;
  }

  public setWagerResponse(response: KumuWagerResponse): void {
    this.wagerResponse = response;
    this.events.router.emit(BaseReelEvent.onReelSpinResponse, {
      reel: this,
      wagerResponse: this.wagerResponse,
    });
  }

  public getWagerResponse(): KumuWagerResponse {
    return this.wagerResponse;
  }

  public isAnticipating(): boolean {
    return this.isAntic;
  }

  public anticipateStart(): void {
    const { type, index } = this.properties;
    this.isAntic = true;
    this.events.router.emit(BaseReelEvent.onReelAnticipateStart, this);
    this.animationAdapter.showAnticipation({
      show: true,
      reelIndex: index,
      reelType: type,
    });
  }

  public anticipateComplete(): void {
    const { type, index } = this.properties;
    this.isAntic = false;
    this.events.router.emit(BaseReelEvent.onReelAnticipateComplete, this);
    this.animationAdapter.showAnticipation({
      show: false,
      reelIndex: index,
      reelType: type,
    });
  }

  /**
   * Get a symbol at a specific index
   * @param index - The index of the symbol
   * @param useBleed - Use window index or raw index
   *
   * @example
   * this.getSymbol(0) // returns the symbol at window index 0
   * this.getSymbol(0, false) // returns the symbol at array index 0
   */
  public getSymbol(index: number, useBleed: boolean = true): S {
    const { windowBleed } = this.properties;
    const idx = useBleed ? index + windowBleed : index;
    return this.symbols[idx];
  }

  /**
   * Get all symbols within a specifc index range
   * @param start - Starting index
   * @param end - Ending index
   * @param useBleed - Use window index or raw index
   */
  public getSymbols(start: number, end: number, useBleed: boolean = true): S[] {
    const symbols = [];
    for (let index = start; index < end; index++) {
      symbols.push(this.getSymbol(index, useBleed));
    }
    return symbols;
  }

  public getAllSymbols(): S[] {
    return this.symbols;
  }

  public setSymbols(symbols: string[]): void {
    const { windowSize, windowBleed } = this.properties;
    symbols.forEach((symbolId, i) => {
      const sIndex = windowBleed + i - (symbols.length - windowSize);
      const symbol = this.symbols[sIndex];
      symbol.setId(symbolId);
      symbol.reset();
    });
  }

  /**
   * Sets the speed the reel will spin
   *
   * @param speed - Symbols per-second
   */
  public setSpinSpeed(speed: number): void {
    this.moduloDelta = speed / CanvasService.TARGET_FPS;
  }

  public setModuloFactor(factor: number): void {
    this.moduloFactor = factor;
  }

  public getModuloFactor(): number {
    return this.moduloFactor;
  }

  public async inturrupt(): Promise<void> {
    this.setSpinning(true);
    this.setSpinSpeed(0);
    this.setModuloFactor(0);
    await this.moveTo(0, 0.1).then(() => {
      this.setSpinning(false);
    });
  }

  /**
   * Move the reel by a specific amount of symbols, over a specific
   * amount of time, with optional easing
   *
   * @param symbols - The amount of symbols to move the reel by
   * @param duration - The time it takes
   * @param ease - The easing applied
   */
  public moveBy(
    symbols: number,
    duration: number = 1,
    ease: gsap.EaseString = 'none',
  ): Promise<void> {
    return new Promise((resolve: () => void) => {
      this.setSpinSpeed(0);

      const tweenObj = {
        moduloFactor: 0,
        balanced: 0,
        spliceBalancing: 0,
      };

      this.moduloDeltaTween?.kill();
      this.moduloDeltaTween = gsap.to(tweenObj, {
        moduloFactor: symbols,
        duration:
          duration /
          gsap.globalTimeline.timeScale(),
        ease,
        onUpdate: () => {
          tweenObj.balanced = tweenObj.moduloFactor - tweenObj.spliceBalancing;
          this.moduloFactor = tweenObj.balanced;
          const floored = Math.floor(tweenObj.moduloFactor);
          if (floored > tweenObj.spliceBalancing) {
            tweenObj.spliceBalancing += floored - tweenObj.spliceBalancing;
          }
        },
        onComplete: () => {
          return resolve();
        },
      });
    });
  }

  /**
   * Move the reel to a specific symbols position, over a specific
   * amount of time, with optional easing
   *
   * @param symbols - The position of symbol to move the reel to
   * @param duration - The time it takes
   * @param ease - The easing applied
   */
  public async moveTo(
    symbols: number,
    duration: number = 1,
    ease: gsap.EaseString = 'none',
  ): Promise<void> {
    return new Promise((resolve: () => void) => {
      this.setSpinSpeed(0);

      const tweenObj = {
        moduloFactor: this.moduloFactor,
      };

      this.moduloDeltaTween?.kill();
      this.moduloDeltaTween = gsap.to(tweenObj, {
        moduloFactor: symbols,
        duration:
          duration /
          gsap.ticker.deltaRatio(CanvasService.TARGET_FPS) /
          (gsap.globalTimeline.timeScale() === 0
            ? 1
            : gsap.globalTimeline.timeScale()),
        ease,
        onUpdate: () => {
          this.moduloFactor = tweenObj.moduloFactor;
        },
        onComplete: () => {
          this.moduloFactor = 0;
          resolve();
        },
      });
    });
  }

  /**
   * Move a symbol to a specific window index on the reel
   *
   * @param wIndex - Window index of target symbol
   * @param wTo - Window index of target position
   * @param duration - The time it takes
   * @param ease - The easing applied
   */
  public moveSymbolTo(
    wIndex: number,
    wTo: number,
    duration: number = 1,
    ease: gsap.EaseString = 'none',
  ): Promise<void> {
    return new Promise((resolve: () => void) => {
      const { position } = this.calcSymbolPosition(wTo);
      const symbol = this.getSymbol(wIndex);

      const hasMoved = symbol.position.y !== position.y;

      gsap.to(symbol.position, {
        x: position.x,
        y: position.y,
        duration,
        ease,
        onComplete: () => {
          symbol.setWindowIndex(wTo);
          const info = this.getInfo();
          this.events.router.emit(BaseReelEvent.onReelSymbolLanding, {
            reelType: info.type,
            reelIndex: info.index,
            symbolId: symbol.getId(),
            newSymbol: this.newCascadeSymbols.includes(symbol.getId()),
            hasMoved: hasMoved,
            wToIndex: wTo,
          });
          resolve();
        },
      });
    });
  }

  /**
   * Move a symbol from  a specific window index,
   * to a specific window index on the reel
   *
   * @param wFrom - Window index of target symbol
   * @param wTo - Window index of target position
   * @param duration - The time it takes
   * @param ease - The easing applied
   */
  public moveSymbolFromTo(
    wFrom: number,
    wTo: number,
    duration: number = 1,
    ease: gsap.EaseString = 'none',
  ): Promise<void> {
    return new Promise((resolve: () => void) => {
      const { position: fromPos } = this.calcSymbolPosition(wFrom);
      const { position: toPos } = this.calcSymbolPosition(wTo);
      const symbol = this.getSymbol(wFrom);
      gsap.fromTo(
        symbol.position,
        { x: fromPos.x, y: fromPos.y },
        {
          x: toPos.x,
          y: toPos.y,
          duration,
          ease,
          onComplete: () => {
            symbol.setWindowIndex(wTo);
            resolve();
          },
        },
      );
    });
  }

  /**
   * Move a specific symbol through a path of positions
   * along the window indices of the reel
   *
   * @param symbol - Symbol to move
   * @param wFrom - Window index of starting position
   * @param wTo - Window index of ending position
   * @param duration - Time it takes
   * @param ease - Easing applied
   * @param curviness - Curviness applied
   */
  public moveSymbolThrough(
    symbol: S,
    wFrom: number,
    wTo: number,
    duration: number = 1,
    ease: gsap.EaseString = 'none',
    curviness: number = 0,
  ): Promise<void> {
    return new Promise((resolve: () => void) => {
      const path = this.calcSymbolPath(wFrom, wTo);
      symbol.position.set(path[0].x, path[0].y);

      gsap.to(symbol.position, {
        motionPath: { path, curviness },
        duration,
        ease,
        onComplete: () => {
          symbol.setWindowIndex(wTo);
          resolve();
        },
      });
    });
  }

  /**
   * Animate the whole cascade sequence
   *
   * @param wIndices - Window indices to cascade out
   * @param symbolIds - Reel symbol ids (including ones that didn't cascade)
   * @param duration - Time it takes
   * @param ease - Ease applied
   * @param direction - Direction of cascade
   */
  public async cascadeSymbols(
    wIndices: number[],
    symbolIds: string[],
    duration: number = 0.25,
    ease: gsap.EaseString = 'none',
    direction: ReelDirection = ReelDirection.DOWN,
  ): Promise<void> {
    this.cascading = true;
    this.newCascadeSymbols = [];
    this.events.router.emit(BaseReelEvent.onReelCascadeStarting);

    await this.cascadeSymbolsOut(wIndices, symbolIds, direction);

    this.events.router.emit(BaseReelEvent.onReelCascadeStarted, this.getId());

    const symbolsEnd = this.getSymbols(
      this.getLandingSymbolStartIndex(),
      this.getLandingSymbolEndIndex(),
      false,
    );
    const arrSymIdsEnd = symbolsEnd.map((symbol) => symbol.getProperties().id);

    const amountNewSymbol = wIndices.filter((indice) => indice >= 0).length;
    this.newCascadeSymbols = arrSymIdsEnd.slice(0, amountNewSymbol);

    if (this.isAnticipating()) {
      await new Promise((resolve) =>
        gsap.delayedCall(this.getInfo().index / 3, resolve),
      );
    }
    await this.cascadeSymbolsIn(duration, ease);

    this.cascading = false;
    this.events.router.emit(BaseReelEvent.onReelCascadeComplete, this.getId());
  }

  /**
   * Cascade symbols out
   *
   * @param wIndices - Window indices to cascade out
   * @param symbolIds - Symbols that should be displayed afterward
   * @param direction - Direction of cascade
   */
  protected async cascadeSymbolsOut(
    wIndices: number[],
    symbolIds: string[],
    direction: ReelDirection = ReelDirection.DOWN,
  ): Promise<void> {
    wIndices = wIndices.sort();
    const { windowBleed, windowSize } = this.properties;
    const cascadeSymbols = wIndices.map((wIndex) => this.getSymbol(wIndex));
    const { type, index } = this.getInfo();

    for (let i = 0; i < cascadeSymbols.length; i++) {
      const sym = cascadeSymbols[i];
      const spliceIndex = this.symbols.indexOf(sym);
      const splicedSymbol = this.symbols.splice(spliceIndex, 1)[0];

      const cascadeIndex =
        direction === ReelDirection.DOWN
          ? -windowBleed - 1 - i
          : windowSize + windowBleed + i;
      const { position } = this.calcSymbolPosition(cascadeIndex);
      splicedSymbol.position.set(position.x, position.y);
      splicedSymbol.setWindowIndex(cascadeIndex);

      if (direction === ReelDirection.DOWN) {
        this.symbols.unshift(splicedSymbol);
        this.setChildIndex(splicedSymbol, 0);
        splicedSymbol.setId(this.reelStrip.next());
      } else if (direction === ReelDirection.UP) {
        this.symbols.push(splicedSymbol);
        this.setChildIndex(splicedSymbol, this.symbols.length - 1);
        splicedSymbol.setId(this.reelStrip.prev());
      }
      splicedSymbol.reset();

      this.events.router.emit(BaseReelEvent.onReelCascadedSymbolOut, {
        type,
        reelIndex: index,
        symbolIndex: splicedSymbol.getWindowIndex(),
        uid: splicedSymbol.uid,
        symbolId: splicedSymbol.getId(),
      });
    }

    this.ensureCorrectSymbols(symbolIds);
  }

  /**
   * Cascade symbols in
   *
   * @param durationPerSymbol - Duration (per symbol)
   * @param ease - Ease applied
   */
  protected async cascadeSymbolsIn(
    durationPerSymbol: number,
    ease: gsap.EaseString = 'none',
  ): Promise<void> {
    const { windowBleed } = this.properties;
    const promises: Promise<void>[] = [];

    for (let i = this.symbols.length - 1; i >= 0; i--) {
      const wTo = i - windowBleed;
      const duration = durationPerSymbol * promises.length;
      promises.push(this.moveSymbolTo(wTo, wTo, duration, ease));
    }

    await Promise.all(promises);
  }

  /**
   * Ensure the symbols on the reels match the symbols given in the array arg
   * @param symbolIds - Symbol ids to match
   */
  protected ensureCorrectSymbols(symbolIds: string[]): void {
    symbolIds = symbolIds.slice();
    const { windowBleed } = this.properties;
    const from = this.symbols.length - windowBleed - 1;
    const to = from - symbolIds.length + 1;
    const { type, index } = this.getInfo();
    // Log.i(`[BaseReel] - Ensure sym ${from}-${to}`, this.properties.label, symbolIds);
    for (let i = from; i >= to; i--) {
      const targetId = symbolIds.pop();
      // Log.i(`[BaseReel] - set symbol at index ${i} id`, targetId);
      this.symbols[i].setId(targetId);
      this.symbols[i].reset();
      this.events.router.emit(BaseReelEvent.onReelEnsureSymbol, {
        type,
        reelIndex: index,
        symbolIndex: this.symbols[i].getWindowIndex(),
        uid: this.symbols[i].uid,
        symbolId: targetId,
      });
    }
  }

  /**
   * Update loop, executed every frame
   */
  protected update(): void {
    if (this.spinning) {
      this.moduloFactor +=
        this.moduloDelta *
        gsap.ticker.deltaRatio(CanvasService.TARGET_FPS) *
        gsap.globalTimeline.timeScale();

      this.moveSpinningSymbols();
    }
  }

  /**
   * Move all symbols by the `moduloFactor` and splice
   * when neccessary
   */
  protected moveSpinningSymbols(): void {
    const { windowSize, windowBleed } = this.properties;
    const negIdx = -windowBleed;
    const posIdx = windowSize + windowBleed;
    for (let wIndex = posIdx - 1; wIndex >= negIdx; wIndex--) {
      const symbol = this.getSymbol(wIndex);
      const { position } = this.calcSymbolPosition(wIndex, this.moduloFactor);

      this.events.router.emit(BaseReelEvent.onReelSymbolModuloFactorUpdate, {
        data: {
          position: {
            reelType: this.properties.type,
            reelIndex: this.properties.index,
            symbolIndex: wIndex,
          },
          moduloFactor: this.moduloFactor,
        },
      });

      symbol.position = position;
      symbol.setWindowIndex(wIndex);
      this.spliceSymbols();
    }
  }

  /**
   * Splice however many symbols required to maintain the
   * structure of the reel as they move
   */
  protected spliceSymbols(): void {
    const totalSplices = Math.floor(Math.abs(this.moduloFactor));
    for (let spliceIndex = 0; spliceIndex < totalSplices; spliceIndex++) {
      let splicedSymbol: S;
      if (this.moduloFactor > 0) {
        splicedSymbol = this.symbols.pop();
        this.symbols.unshift(splicedSymbol);
        splicedSymbol.setId(this.reelStrip.next());
        this.moduloFactor -= 1;
        splicedSymbol.reset();
      } else if (this.moduloFactor < 0) {
        splicedSymbol = this.symbols.shift();
        this.symbols.push(splicedSymbol);
        splicedSymbol.setId(this.reelStrip.prev());
        this.moduloFactor += 1;
        splicedSymbol.reset();
      }
      this.events.router.emit(BaseReelEvent.onReelSpliceSymbol, {
        reel: this,
        uid: splicedSymbol.uid,
        symbolId: splicedSymbol.getId(),
      });
    }
    if (totalSplices) {
      this.events.router.emit(BaseReelEvent.onReelSplicedSymbols, {
        reel: this,
        totalSplices,
      });
    }
  }

  /**
   * Calculate the symbol position
   * @param wIndex - Window index
   * @param distance - Distance from root
   */
  protected calcSymbolPosition(
    wIndex: number,
    distance: number = 0,
  ): {
    position: Point;
    next: IReelDirectionMutator;
  } {
    const { symbolsRoot, symbolsStagger } = this.properties;
    const position = new Point(
      symbolsRoot.x,
      symbolsRoot.y + symbolsStagger.y * wIndex + symbolsStagger.y * distance,
    );
    return { position, next: { x: 0, y: 1 } };
  }

  /**
   * Calculate the symbol path
   * @param wFrom - Window index from
   * @param wTo - Window index to
   */
  protected calcSymbolPath(wFrom: number, wTo: number): Point[] {
    const path: Point[] = [];
    const dir: ReelDirection =
      wFrom < wTo ? ReelDirection.DOWN : ReelDirection.UP;
    if (dir === ReelDirection.DOWN) {
      for (let i = wFrom; i <= wTo; i++) {
        const { position } = this.calcSymbolPosition(i);
        path.push(position);
      }
    } else if (dir === ReelDirection.UP) {
      for (let i = wFrom; i >= wTo; i--) {
        const { position } = this.calcSymbolPosition(i);
        path.push(position);
      }
    }
    return path;
  }

  protected createSymbols(): void {
    const {
      symbolsDefault,
      symbols,
      symbolClass: SymbolClass,
      windowSize,
      windowBleed,
    } = this.properties;

    this.reelStrip.setIndex(this.reelStrip.getIndex() - 1);
    const negIdx = -windowBleed;
    const posIdx = windowSize + windowBleed;

    for (let wIndex = negIdx; wIndex < posIdx; wIndex++) {
      const symbolId = this.reelStrip.next();
      const mergedProps = deepMerge({}, symbolsDefault, symbols[symbolId]);

      const symbol = new SymbolClass(mergedProps, this.symbolProps, this);
      symbol.setWindowIndex(wIndex);
      this.symbols.push(symbol as S);

      const { position } = this.calcSymbolPosition(wIndex);
      symbol.position = position;
      this.addChild(symbol);
    }
  }
}
