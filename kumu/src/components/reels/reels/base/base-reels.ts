import { Container, Graphics, Texture } from 'pixi.js';

import {
  IBaseReelProps,
  IBaseReelsProps,
  KumuReelType,
} from '@kumu/components/reels/reels-props';
import { BaseReel } from '@kumu/components/reels/reels/base/base-reel';
import { ReelStrip } from '@kumu/components/reels/reelsets/reel-strip';
import { ReelState } from '@kumu/components/reels/state/reel-state';
import { SpinMachine } from '@kumu/components/reels/state/spin-machine';
import { IReelStateProps } from '@kumu/components/reels/state/spin-machine-props';
import { ISymbolPropsMap } from '@kumu/components/reels/symbol/standard-symbol';
import { KumuSymbolAnimationName } from '@kumu/components/reels/symbol/symbol-props';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import { AssetService } from '@kumu/services/assets/asset-service';
import { KumuWagerResponse } from '@kumu/services/comms/data/kumu-wager-response';
import { EventsService } from '@kumu/services/events/events-service';
import { JuridictionService } from '@kumu/services/juridiction/juridiction-service';
import { GameSettingsEvent } from '@kumu/services/services-enums';
import { deepMerge } from '@kumu/utils';
import { registry } from '@kumu/registry/registry';

export class BaseReels<
  R extends BaseReel,
  P extends IBaseReelsProps,
> extends Container {
  /** JuridictionService {@link JuridictionService}*/
  protected juridictionService: JuridictionService;
  /** EventsService {@link EventsService}*/
  protected eventsService: EventsService;
  protected properties: P;
  protected reels: R[];
  protected reelstrips: ReelStrip[];
  protected spinMachine: SpinMachine;
  protected symbolAnimationFrames: {
    [id: string]: {
      [key in KumuSymbolAnimationName]?: Texture[];
    };
  };

  constructor(
    props: P,
    spinMachine: SpinMachine,
    strips?: ReelStrip[],
    stops?: number[]
  ) {
    super({ label: props.label });
    this.juridictionService = registry.getService(JuridictionService);
    this.eventsService = registry.getService(EventsService);
    this.properties = props;
    this.spinMachine = spinMachine;

    this.createSymbolAnimationFrames();

    this.position.set(this.properties.x, this.properties.y);

    if (strips) {
      this.reelstrips = strips;
      this.setReelStops(stops);
    }
  }

  public init(): void {
    this.createReels();
    this.createSpinStates();
    this.eventsService.router.on(GameSettingsEvent.onSetJuridiction, () => {
      this.setJuridictionSpinStates();
    });
  }

  public getReels(): R[] {
    return this.reels;
  }

  public getAnimationFrames(
    symbolId: string,
    anim: KumuSymbolAnimationName
  ): Texture[] {
    return this.symbolAnimationFrames[symbolId][anim];
  }

  public setReelStrips(strips: ReelStrip[], stops?: number[]): void {
    this.reelstrips = strips;
    if (stops) {
      this.setReelStops(stops);
    }
    this.reelstrips.forEach((strip, index) => {
      this.reels[index].setReelStrip(strip);
    });
  }

  public setReelStops(stops: number[]): void {
    this.reelstrips?.forEach((strip, index) => {
      strip.setIndex(stops[index]);
    });
  }

  public setWagerResponse(response: KumuWagerResponse): void {
    this.reels.forEach((reel) => reel.setWagerResponse(response));
  }

  protected createReels(): void {
    this.reels = this.properties.reels.map((props, index) => {
      const reelProps: IBaseReelProps = deepMerge(
        {},
        this.properties.reelsDefault,
        props,
        { index }
      );

      const allSymbolProps: ISymbolPropsMap = {};
      Object.values(reelProps.symbols).forEach((symProps) => {
        allSymbolProps[symProps.id] = deepMerge(
          {},
          reelProps.symbolsDefault,
          symProps
        );
      });

      const { reelClass: ReelClass } = reelProps;
      const reelInstance = new ReelClass(
        reelProps,
        this.reelstrips[index],
        allSymbolProps
      ) as R;
      this.createMask(reelProps, reelInstance);

      return this.addChild(reelInstance);
    });
  }

  protected createSpinStates(): void {
    const { statesDefault, states: reelStates } = this.properties.spinStates;

    this.reels.forEach((reel, index) => {
      const max = Math.max(statesDefault.length, reelStates[index].length);
      for (let i = 0; i < max; i++) {
        const props: IReelStateProps = deepMerge(
          {},
          statesDefault[i],
          reelStates[index][i]
        );
        const { stateClass: StateClass } = props;
        if (!StateClass) {
          throw new Error(`Cannot instantiate reel state '${props.name}'`);
        }
        const state = new StateClass(
          props,
          reel
        ) as ReelState<IReelStateProps, R>;
        reel.getStates().addState(state);

        if (props.transitions) {
          Object.entries(props.transitions).forEach(([event, to]) => {
            reel.getStates().mapTransition(state.name, event, to);
          });
        }
      }
      this.spinMachine.addReelStates(reel.getStates());
    });
    this.setJuridictionSpinStates();
  }

  protected setJuridictionSpinStates(): void {
    const juridictionProps = this.juridictionService.getJuridictionProps();
    if (
      juridictionProps === undefined ||
      juridictionProps.reelProps === undefined
    ) {
      return;
    }
    const juridictionReelsProps = juridictionProps.reelProps;

    let juriStatesDef: DeepPartial<DeepPartial<IReelStateProps>>[],
      juriReelStates: DeepPartial<DeepPartial<IReelStateProps>>[][];
    if (this.properties.reelsDefault.type === KumuReelType.BoosterBeltReel) {
      juriStatesDef =
        juridictionReelsProps.boosterBeltReels.spinStates.statesDefault;
      juriReelStates = juridictionReelsProps.boosterBeltReels.spinStates.states;
    } else {
      juriStatesDef =
        juridictionReelsProps.standardReels.spinStates.statesDefault;
      juriReelStates = juridictionReelsProps.standardReels.spinStates.states;
    }
    this.reels.forEach((reel, index) => {
      const reelStates = reel.getStates().getReelState();
      reelStates.forEach((states: ReelState, stateName: string) => {
        const stateDefProps = juriStatesDef.filter((props: IReelStateProps) => {
          return props.name === stateName;
        })[0];
        const stateReelProps =
          juriReelStates && juriReelStates[index]
            ? juriReelStates[index].filter((props: IReelStateProps) => {
                return props.name === stateName;
              })[0]
            : {};
        states.setProperties(stateDefProps, stateReelProps);
      });
    });
  }

  protected createSymbolAnimationFrames(): void {
    const { symbols } = this.properties.reelsDefault;
    const assets = registry.getService(AssetService);
    this.symbolAnimationFrames = {};
    Object.entries(symbols).forEach(([id, symbolProps]) => {
      if (symbolProps.animations) {
        Object.entries(symbolProps.animations).forEach(([anim, animProps]) => {
          const textures = assets.getAnimationFromAtlas(
            animProps.prefix,
            animProps.atlas,
          );
          this.symbolAnimationFrames[id] = {
            [anim]: textures,
          };
        });
      }
    });
  }

  protected createMask(props: IBaseReelProps, reelInstance: R): Graphics {
    const maskGfx = new Graphics({ label: 'Reel-Mask' });
    props.mask.forEach((el) => {
      maskGfx.rect(el.x, el.y, el.width, el.height);
      maskGfx.fill(el.color !== undefined ? el.color : 0x00ff00);
      maskGfx.alpha = !isNaN(el.alpha) ? el.alpha : 0.6;
    });
    if (!props.debugMask) {
      reelInstance.mask = maskGfx;
    }
    maskGfx.position.set(props.x, props.y);
    return this.addChild(maskGfx);
  }
}
