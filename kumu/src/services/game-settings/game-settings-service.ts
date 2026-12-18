import {
  IBabylonProps,
  IBabylonReelsProps,
  IBabylonSymbolProps,
  IReelsProps,
  KumuReelType,
} from '@kumu/components/reels/reels-props';
import { BaseService } from '@kumu/services/base-service';
import { Audio } from '@kumu/services/game-settings/audio';
import { Autoplay } from '@kumu/services/game-settings/autoplay';
import { BuyBonus } from '@kumu/services/game-settings/buy-bonus';
import { Financial } from '@kumu/services/game-settings/financial';
import { SpinBehavior } from '@kumu/services/game-settings/spin-behavior';
import { GameSettingCookiesName } from '@kumu/services/services-enums';

export class GameSettingsService extends BaseService {
  protected financial: Financial;
  protected audio: Audio;
  protected autoplay: Autoplay;
  protected buyBonus: BuyBonus;
  protected spinBehavior: SpinBehavior;
  protected reelsComponentProps: IReelsProps;
  protected babylonProps: IBabylonProps;

  public async init(): Promise<void> {
    this.financial = new Financial(this);
    this.audio = new Audio(this);
    this.autoplay = new Autoplay(this);
    this.buyBonus = new BuyBonus(this);
    this.spinBehavior = new SpinBehavior(this);
  }

  public getFinancial(): Financial {
    return this.financial;
  }

  public getAutoplay(): Autoplay {
    return this.autoplay;
  }

  public getAudio(): Audio {
    return this.audio;
  }

  public getBuyBonus(): BuyBonus {
    return this.buyBonus;
  }

  public getSpinBehavior(): SpinBehavior {
    return this.spinBehavior;
  }

  public recordSetting(
    settingName: GameSettingCookiesName,
    value: string,
  ): void {
    localStorage.setItem(settingName, value);
  }

  public getSetting(settingName: GameSettingCookiesName): string | null {
    const setting = localStorage.getItem(settingName);
    if (setting === undefined || setting === 'undefined' || setting === 'NaN') {
      return null;
    }
    return setting;
  }

  public setReelsProps(props: IReelsProps): void {
    this.reelsComponentProps = props;
  }

  public getBabylonReelsProps(): IBabylonProps {
    if (this.babylonProps) {
      return this.babylonProps;
    }

    const babylonProps: IBabylonReelsProps[] = [];
    const symbolProps: Map<string, IBabylonSymbolProps> = new Map();

    const boosterProps = this.reelsComponentProps.boosterBeltReels;
    const boosterReelsDefault = boosterProps.reelsDefault;

    boosterProps.reels.forEach((reel, reelIndex) => {
      const symbols = reel.symbols ?? boosterReelsDefault.symbols;

      Object.values(symbols).forEach((symbol) => {
        symbolProps.set(symbol.id, {
          id: symbol.id,
          label: symbol.label,
          assetName: symbol.static.frame,
          reels: [KumuReelType.BoosterBeltReel],
        });
      });
      const beltMutation =
        reel.beltMutations ?? boosterReelsDefault.beltMutations;
      const windowIndex = reel.windowIndex ?? boosterReelsDefault.windowIndex;
      const windowSize = reel.windowSize ?? boosterReelsDefault.windowSize;
      const symbolsRoot = reel.symbolsRoot ?? boosterReelsDefault.symbolsRoot;
      const symbolsStagger =
        reel.symbolsStagger ?? boosterReelsDefault.symbolsStagger;
      // const windowBleed = reel.windowBleed ?? boosterReelsDefault.windowBleed;

      let mutationX: number = 0;
      let mutationY: number = 0;
      beltMutation.forEach((mutation, mutationKey) => {
        mutationX += mutation.x ?? 0;
        mutationY += mutation.y ?? 0;
        if (
          windowIndex <= mutationKey &&
          mutationKey < windowIndex + windowSize
        ) {
          babylonProps.push({
            position: {
              reelType: KumuReelType.BoosterBeltReel,
              reelIndex: reelIndex,
              symbolIndex: mutationKey - windowIndex,
            },
            x: symbolsRoot.x + symbolsStagger.x * mutationX,
            y: symbolsRoot.y + symbolsStagger.y * mutationY,
          });
        }
      });
    });

    const standardProps = this.reelsComponentProps.standardReels;
    const standardReelsDefault = standardProps.reelsDefault;

    standardProps.reels.forEach((reel) => {
      const symbols = reel.symbols ?? standardReelsDefault.symbols;
      Object.values(symbols).forEach((symbol) => {
        if (symbolProps.has(symbol.id)) {
          const props = symbolProps.get(symbol.id);
          if (props.reels.includes(KumuReelType.BoosterBeltReel)) {
            props.reels = [
              KumuReelType.BoosterBeltReel,
              KumuReelType.StandardReel,
            ];
          }
        } else {
          symbolProps.set(symbol.id, {
            id: symbol.id,
            label: symbol.label,
            assetName: symbol.static.frame,
            reels: [KumuReelType.StandardReel],
          });
        }
      });
      const windowSize = reel.windowSize ?? standardReelsDefault.windowSize;
      const symbolsRoot = reel.symbolsRoot ?? standardReelsDefault.symbolsRoot;
      const symbolsStagger =
        reel.symbolsStagger ?? boosterReelsDefault.symbolsStagger;
      for (let i = 0; i < windowSize; i++) {
        babylonProps.push({
          position: {
            reelType: KumuReelType.StandardReel,
            reelIndex: reel.index,
            symbolIndex: i,
          },
          x: symbolsRoot.x + (reel.x ?? 0),
          y: symbolsRoot.y + (reel.y ?? 0) + symbolsStagger.y * i,
        });
      }
    });
    this.babylonProps = {
      reels: babylonProps,
      symbols: Array.from(symbolProps.values()),
    };
    return this.babylonProps;
  }
}
