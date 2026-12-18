import gsap from 'gsap';
import { Container, Texture } from 'pixi.js';

import { Component } from '@kumu/components/component';
import {
  defaultReelsProps,
  IReelsProps,
  KumuReelType,
} from '@kumu/components/reels/reels-props';
import { BaseReel } from '@kumu/components/reels/reels/base/base-reel';
import { BoosterBeltReel } from '@kumu/components/reels/reels/booster-belt/booster-belt-reel';
import { BoosterBeltReels } from '@kumu/components/reels/reels/booster-belt/booster-belt-reels';
import { StandardReel } from '@kumu/components/reels/reels/standard/standard-reel';
import { StandardReels } from '@kumu/components/reels/reels/standard/standard-reels';
import { ReelSets } from '@kumu/components/reels/reelsets/reel-sets';
import { ReelStrip } from '@kumu/components/reels/reelsets/reel-strip';
import { SpinMachine } from '@kumu/components/reels/state/spin-machine';
import { StandardSymbol } from '@kumu/components/reels/symbol/standard-symbol';
import { KumuSymbolAnimationName } from '@kumu/components/reels/symbol/symbol-props';
import { KumuSymbolId } from '@kumu/core-enums';
import { applyResponsiveLayout } from '@kumu/global/responsive-layout';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import { registry } from '@kumu/registry/registry';
import { AssetService } from '@kumu/services/assets/asset-service';
import { CanvasService } from '@kumu/services/canvas/canvas-service';
import { CommsService } from '@kumu/services/comms/comms-service';
import { KumuInitResponse } from '@kumu/services/comms/data/kumu-init-response';
import { KumuWagerResponse } from '@kumu/services/comms/data/kumu-wager-response';
import { IReelSet } from '@kumu/services/comms/schema/response/kumu-init-response-data-schema';
import {
  KumuReelData,
  KumuSymbolPosition,
} from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { EventsService } from '@kumu/services/events/events-service';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { LayerService } from '@kumu/services/layer/layer-service';
import {
  AssetLoaderEvent,
  CommsEvent,
  ReelsComponentEvent,
  SpinMachineEvent,
} from '@kumu/services/services-enums';
import { deepMerge, Log, promiseSet, randomRangeInt } from '@kumu/utils';

export class ReelsComponent<
  R extends StandardReel = StandardReel,
  M extends BoosterBeltReel = BoosterBeltReel,
> extends Component<IReelsProps> {
  protected defaultProperties: DeepPartial<IReelsProps> = defaultReelsProps;
  protected comms: CommsService;
  protected assets: AssetService;
  protected layers: LayerService;
  protected gameSettingsService: GameSettingsService;
  protected reelSets: ReelSets;
  protected standardReels: StandardReels<R>;
  protected boosterBeltReels: BoosterBeltReels<M>;
  protected spinMachine: SpinMachine;
  protected cascadesCount: number;
  protected symbolPositionsDirty: boolean;
  protected spinTiming: {
    starting: number;
    completed: number;
    duration: number;
  } = {
    starting: -1,
    completed: -1,
    duration: -1,
  };
  protected nonWinningReels: {
    [KumuReelType.BoosterBeltReel]: string[][];
    [KumuReelType.StandardReel]: string[][];
  }[] = [];
  protected startingSymbols: string[][];

  constructor(props?: DeepPartial<IReelsProps>) {
    super(new Container({ label: 'Reels-View' }), props);
    this.eventsService = registry.getService(EventsService);
    this.gameSettingsService = registry.getService(GameSettingsService);
    this.spinMachine = new SpinMachine();
    this.symbolPositionsDirty = false;
    this.eventsService.router.once(CommsEvent.onDataIn, (data) => {
      const initResponse = data as KumuInitResponse;
      const reelsets = initResponse.initData?.reelSets;
      if (reelsets && !this.reelSets) {
        this.setReelsets(reelsets);
      }
    });
    this.gameSettingsService.setReelsProps(deepMerge(defaultReelsProps, props));
  }

  public init(): void {
    super.init();
    this.layers = registry.getService(LayerService);
    this.assets = registry.getService(AssetService);
    this.comms = registry.getService(CommsService);
    this.cascadesCount = 0;

    this.initBoosterBeltReels();
    this.initStandardReels();
    this.mountView();

    applyResponsiveLayout(this.view, this.properties.layout);

    this.createEventListeners();

    this.spinMachine.init();
  }

  public setNonWinningReels(
    nonWinningReels: {
      [KumuReelType.BoosterBeltReel]: string[][];
      [KumuReelType.StandardReel]: string[][];
    }[],
  ): void {
    this.nonWinningReels = nonWinningReels;
  }

  public getNonWinningReels(): {
    [KumuReelType.BoosterBeltReel]: string[][];
    [KumuReelType.StandardReel]: string[][];
  }[] {
    return this.nonWinningReels;
  }

  public applyNonWinningSymbols(): void {
    const nonWinningReels = this.getNonWinningReels();
    if (!nonWinningReels.length) {
      return;
    }

    const nonWinningReel =
      nonWinningReels[randomRangeInt(0, nonWinningReels.length - 1)];
    this.setSymbols([
      ...nonWinningReel[KumuReelType.BoosterBeltReel],
      ...nonWinningReel[KumuReelType.StandardReel],
    ]);
  }

  public getSpinMachine(): SpinMachine {
    return this.spinMachine;
  }

  public getSymbolAnimationFrames(
    type: KumuReelType,
    symbolId: string,
    animName: KumuSymbolAnimationName,
  ): Texture[] {
    if (type === KumuReelType.BoosterBeltReel) {
      return this.boosterBeltReels.getAnimationFrames(symbolId, animName);
    }
    return this.standardReels.getAnimationFrames(symbolId, animName);
  }

  public getReels(): { boosterBeltReels: M[]; standardReels: R[] } {
    return {
      boosterBeltReels: this.boosterBeltReels.getReels(),
      standardReels: this.standardReels.getReels(),
    };
  }

  public getReelsArray(): (M | R)[] {
    return [
      ...this.boosterBeltReels.getReels(),
      ...this.standardReels.getReels(),
    ];
  }

  public getReel(type: KumuReelType, index: number): R | M {
    if (type === KumuReelType.BoosterBeltReel) {
      return this.boosterBeltReels.getReels()[index];
    }
    return this.standardReels.getReels()[index];
  }

  public getReelsets(): ReelSets {
    return this.reelSets;
  }

  /**
   *
   * @param reelsets - The reelsets to set.
   */
  public setReelsets(reelsets: IReelSet[]): void {
    this.reelSets = new ReelSets();
    reelsets.forEach((reelSet: IReelSet) => {
      this.reelSets.add(reelSet.name, reelSet);
    });
  }

  public getSymbols(): string[][] {
    const symbols: string[][] = [];
    this.getReelsArray().forEach((reel: BaseReel) => {
      const { landingSymbolStartIndex, landingSymbolEndIndex } = reel.getInfo();
      symbols.push(
        reel
          .getSymbols(landingSymbolStartIndex, landingSymbolEndIndex, false)
          .map((symbols) => {
            return symbols.getId();
          }),
      );
    });
    return symbols;
  }

  public setSymbols(symbols: string[][]): void {
    this.getReelsArray().forEach((reel: BaseReel, index: number) => {
      reel.setSymbols(symbols[index]);
    });
    this.emitSymbolPositions(true);
  }

  public spin(): void {
    this.startingSymbols = this.getSymbols();
    // listen for spin machine starting (begin reels spinning)
    this.eventsService.router.once(SpinMachineEvent.onSpinStarting, () => {
      Log.d('[ReelsComponent] SPIN STARTING');
      this.eventsService.router.emit(ReelsComponentEvent.onSpinStarting);
      this.spinTiming.starting =
        gsap.ticker.time * gsap.globalTimeline.timeScale();
      this.cascadesCount = 0;
    });
    // listen for spin machine started (waiting for server response)
    this.eventsService.router.once(SpinMachineEvent.onSpinStarted, () => {
      Log.d('[ReelsComponent] SPIN STARTED');
      this.eventsService.router.emit(ReelsComponentEvent.onSpinStarted);
    });
    // listen for spin machine complete (reels stopped)
    this.eventsService.router.once(SpinMachineEvent.onSpinComplete, () => {
      this.spinTiming.completed =
        gsap.ticker.time * gsap.globalTimeline.timeScale();
      this.spinTiming.duration =
        this.spinTiming.completed - this.spinTiming.starting;
      Log.d(`[ReelsComponent] SPIN COMPLETED IN: ${this.spinTiming.duration}s`);
      this.eventsService.router.emit(ReelsComponentEvent.onSpinComplete);
    });

    // perform spin
    this.spinMachine.spin();
  }

  public inturrupt(): void {
    this.spinMachine.inturrupt();
    this.setSymbols(this.startingSymbols);
  }

  public async cascadeSymbols(
    positions: KumuSymbolPosition[],
    reelData: KumuReelData[],
    duration: number = 0.25,
    ease: {
      standard: gsap.EaseString;
      boosterBelt: gsap.EaseString;
    } = {
      standard: 'none',
      boosterBelt: 'none',
    },
  ): Promise<void> {
    const boosterBelt: KumuSymbolPosition[][] = [];
    const standard: KumuSymbolPosition[][] = [];
    positions.forEach((pos: KumuSymbolPosition) => {
      if (pos.reelType === KumuReelType.BoosterBeltReel) {
        if (!boosterBelt[pos.reelIndex]) {
          boosterBelt[pos.reelIndex] = [];
        }
        boosterBelt[pos.reelIndex].push(pos);
      } else {
        if (!standard[pos.reelIndex]) {
          standard[pos.reelIndex] = [];
        }
        standard[pos.reelIndex].push(pos);
      }
    });

    const mbIndices = boosterBelt.map((positions) =>
      positions.map((pos) => pos.symbolIndex),
    );
    const mbReelData = reelData.filter(
      (r) => r.reelType === KumuReelType.BoosterBeltReel,
    );
    const mbPromises: (() => Promise<void>)[] = [];
    mbIndices.forEach((symbolIndices, reelIndex) => {
      const reel = this.getReel(KumuReelType.BoosterBeltReel, reelIndex);
      const symIds = mbReelData[reelIndex].symbols;
      mbPromises.push(() =>
        reel.cascadeSymbols(symbolIndices, symIds, duration, ease.boosterBelt),
      );
    });

    const stIndices = standard.map((positions) =>
      positions.map((pos) => pos.symbolIndex),
    );
    const stReelData = reelData.filter(
      (r) => r.reelType === KumuReelType.StandardReel,
    );
    const stPromises: (() => Promise<void>)[] = [];
    stIndices.forEach((symbolIndices, reelIndex) => {
      const reel = this.getReel(KumuReelType.StandardReel, reelIndex);
      const symIds = stReelData[reelIndex].symbols;
      stPromises.push(() =>
        reel.cascadeSymbols(symbolIndices, symIds, duration, ease.standard),
      );
    });
    this.eventsService.router.emit(
      ReelsComponentEvent.onCascadeStart,
      'cascade_' + this.cascadesCount,
    );

    this.updateCascadeAnticipationStates();

    await promiseSet([...mbPromises, ...stPromises]);

    this.symbolPositionsDirty = true;

    this.updateCascadeAnticipationStates();

    this.eventsService.router.emit(ReelsComponentEvent.onCascadeComplete);
    this.cascadesCount++;
  }

  public shouldSpinAnticipate(reel: BaseReel): boolean {
    const allReels = this.getReelsArray();
    const index = allReels.findIndex((r: BaseReel) => r === reel);
    if (index === -1) {
      return false;
    }
    const { anticipationAllowed } = reel.getInfo();
    if (!anticipationAllowed) {
      return false;
    }
    const prevReels = allReels.slice(0, index);
    if (prevReels.length === 0) {
      return false;
    }
    const currentSpin = reel.getWagerResponse()?.getCurrentSpin();
    if (!currentSpin) {
      return false;
    }

    const allSymbols = prevReels.map((checkReel: BaseReel) => {
      const { type, index, hiddenIncomingSymbolCount } = checkReel.getInfo();
      return currentSpin
        .getStopsAndSymbolsForReel(type, index)
        .symbols.slice(hiddenIncomingSymbolCount);
    });

    const fsSymbols = allSymbols
      .flat()
      .filter((symbol: string) => symbol === KumuSymbolId.Scatter);

    return fsSymbols.length >= 2;
  }

  public updateCascadeAnticipationStates(): void {
    const allReels = this.getReelsArray();
    const nbAllScatterSymbols = allReels
      .map((reel: BaseReel) => {
        const { windowSize: otherWindowSize } = reel.getInfo();
        return reel
          .getSymbols(0, otherWindowSize)
          .filter((symbol: StandardSymbol) => {
            return symbol.getId() === KumuSymbolId.Scatter;
          });
      })
      .flat().length;

    allReels.forEach((reel: BaseReel) => {
      const { anticipationAllowed, windowSize: otherWindowSize } =
        reel.getInfo();
      if (anticipationAllowed) {
        const nbScatters = reel
          .getSymbols(0, otherWindowSize)
          .filter((symbol: StandardSymbol) => {
            return symbol.getId() === KumuSymbolId.Scatter;
          }).length;

        if (nbAllScatterSymbols === 2 && nbScatters === 0) {
          reel.anticipateStart();
        } else if (reel.isAnticipating()) {
          reel.anticipateComplete();
        }
      } else if (reel.isAnticipating()) {
        reel.anticipateComplete();
      }
    });
  }

  protected onCommsResponse(response: KumuWagerResponse): void {
    if (response instanceof KumuWagerResponse === false) {
      return;
    }

    this.eventsService.router.emit(
      ReelsComponentEvent.onSpinResponse,
      response,
    );
    this.standardReels?.setWagerResponse(response);
    this.boosterBeltReels?.setWagerResponse(response);
  }

  protected initBoosterBeltReels(): void {
    const { boosterBeltReels: props } = this.properties;
    props.reels = props.reels?.map((reel) =>
      deepMerge({}, props.reelsDefault, reel),
    );
    let boosterBeltStrips = this.reelSets?.get(props.defaultReelSetKey);
    if (!boosterBeltStrips) {
      boosterBeltStrips = [];
      props.reels.forEach((reel) => {
        const weightedSymbols = Object.values(reel.symbols)
          .map((symbol) => Array(symbol.reelStripWeight).fill(symbol.id))
          .flat();
        boosterBeltStrips.push(new ReelStrip([], 0, weightedSymbols));
      });
    }
    this.boosterBeltReels = new BoosterBeltReels(
      props,
      this.spinMachine,
      boosterBeltStrips,
      props.defaultReelStops,
    );
    this.view.addChild(this.boosterBeltReels);
    this.boosterBeltReels.init();
  }

  protected initStandardReels(): void {
    const { standardReels: props } = this.properties;
    props.reels = props.reels?.map((reel) =>
      deepMerge({}, props.reelsDefault, reel),
    );
    let standardStrips = this.reelSets?.get(props.defaultReelSetKey);
    if (!standardStrips) {
      standardStrips = [];
      props.reels.forEach((reel) => {
        const weightedSymbols = Object.values(reel.symbols)
          .map((symbol) => Array(symbol.reelStripWeight).fill(symbol.id))
          .flat();
        standardStrips.push(new ReelStrip([], 0, weightedSymbols));
      });
    }
    this.standardReels = new StandardReels(
      props,
      this.spinMachine,
      standardStrips,
      props.defaultReelStops,
    );
    this.view.addChild(this.standardReels);
    this.standardReels.init();
  }

  protected createEventListeners(): void {
    const canvas = registry.getService(CanvasService);
    canvas.addTickerCallback(() => this.update());

    this.eventsService.router.on(CommsEvent.onDataIn, (res) => {
      this.onCommsResponse(res);
    });

    this.eventsService.router.once(AssetLoaderEvent.onLoadComplete, () =>
      this.emitSymbolPositions(true),
    );
  }

  protected update(): void {
    this.emitSymbolPositions(this.symbolPositionsDirty);
    this.symbolPositionsDirty = false;
  }

  public dirtySymbolPositions(): void {
    this.symbolPositionsDirty = true;
  }

  protected emitSymbolPositions(force: boolean = false): void {
    this.getReelsArray().forEach((reel: BoosterBeltReel | StandardReel) => {
      if (force || reel.isSpinning() || reel.isCascading()) {
        const reelInfo = reel.getInfo();
        reel.getAllSymbols().forEach((symbol) => {
          this.eventsService.router.emit(
            ReelsComponentEvent.onSymbolPositionUpdate,
            {
              data: {
                position: {
                  reelType: reelInfo.type,
                  reelIndex: reelInfo.index,
                  symbolIndex: symbol.getWindowIndex(),
                },
                symbolId: symbol.getId(),
                x: reel.x + symbol.x,
                y: reel.y + symbol.y,
                uid: symbol.uid,
              },
            },
          );
        });
      }
    });
  }
}
