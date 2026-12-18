import { StandardSymbol } from '@kumu/components/reels/symbol/standard-symbol';
import { IStandardSymbolProps } from '@kumu/components/reels/symbol/symbol-props';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import { registry } from '@kumu/registry/registry';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { SpinBehavior } from '@kumu/services/game-settings/spin-behavior';
import { ReelStateAnimationKeys } from '@kumu/services/services-enums';
import { Log,deepMerge } from '@kumu/utils';
import { IAnimateSymbolBahaviorAnimProps } from './animate-symbol-behaviour';

export abstract class AbstractSymbolBehaviour<
  T extends IBaseSymbolBehaviourProps,
  S extends StandardSymbol,
> {
  public abstract setProps(props: DeepPartial<T>): void;
  public abstract execute(symbol: S): Promise<void>;
}

export interface IBaseSymbolBehaviourProps {
  animProps?: {
    [key in ReelStateAnimationKeys]?: IAnimateSymbolBahaviorAnimProps;
  };
  // ..
}

export class BaseSymbolBehaviour<
  T extends IBaseSymbolBehaviourProps = IBaseSymbolBehaviourProps,
  S extends StandardSymbol = StandardSymbol,
> extends AbstractSymbolBehaviour<T, S> {
  protected defaultProps: T;
  protected properties: T;
  /** spin behavior from GameSettingsService {@link SpinBehavior} */
  protected spinBehavior: SpinBehavior;

  constructor() {
    super();
    const gameSettingsService = registry.getService(GameSettingsService);
    this.spinBehavior = gameSettingsService.getSpinBehavior();
  }

  public setProps(props: DeepPartial<T>): void {
    this.properties = deepMerge({}, this.defaultProps, props);
  }

  public getAnimProps(): IAnimateSymbolBahaviorAnimProps {
    return this.properties.animProps[
      this.spinBehavior.reelStateAnimationMode()
    ];
  }

  public async execute(
    symbol: StandardSymbol<IStandardSymbolProps> // eslint-disable-line
  ): Promise<void> {
    Log.throw(`Method not implemented`);
  }
}
