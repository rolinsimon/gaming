import { KumuReelType } from '@kumu/components/reels/reels-props';
import { ClassType } from '@kumu/global/types/class-type';
import { KumuFreeSpinsData } from '@kumu/services/comms/data/kumu-free-spin';
import { KumuMaxWin } from '@kumu/services/comms/data/wins/kumu-max-win';
import { KumuWagerFeatureState } from '@kumu/services/comms/schema/response/kumu-wager-feature-schema';
import {
  KumuCascadeData,
  KumuReelData,
  KumuRemoveData,
  KumuSpinData,
  KumuTransformData,
  KumuWinData,
} from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';

export class KumuSpin implements KumuSpinData {
  public freeSpins: KumuFreeSpinsData;
  public features?: KumuWagerFeatureState;
  public cascade?: KumuCascadeData;
  public type: string;
  constructor(
    public reels: KumuReelData[] = [],
    public wins: KumuWinData[] = [],
    public transforms: KumuTransformData[] = [],
    public removes: KumuRemoveData[] = [],
  ) {
    this.type = this.constructor.name;
    this.freeSpins = {
      total: undefined,
      played: undefined,
      awarded: undefined,
      remaining: undefined,
    };
  }

  public hasWins(): boolean {
    return this.wins.length > 0;
  }

  public hasTransforms(): boolean {
    return this.transforms.length > 0;
  }

  public hasRemoves(): boolean {
    return this.removes.length > 0;
  }

  public hasWinsTransformsOrRemoves(): boolean {
    return (
      this.wins.length > 0 ||
      this.transforms.length > 0 ||
      this.removes.length > 0
    );
  }

  public hasWinsOfType<T extends KumuWinData>(WinClass: ClassType<T>): boolean {
    return this.wins.some((win: KumuWinData) => win instanceof WinClass);
  }

  public getWinsOfType<T extends KumuWinData>(WinClass: ClassType<T>): T[] {
    return this.wins.filter(
      (win: KumuWinData) => win instanceof WinClass,
    ) as T[];
  }

  public getTotalWin(): number {
    return this.wins.reduce((wPrev: number, wCurr: KumuWinData) => {
      if (wCurr instanceof KumuMaxWin) {
        return wCurr.payout?.amount || 0;
      }
      return wPrev + wCurr.payout?.amount || 0;
    }, 0);
  }

  public getTotalBaseWin(): number {
    return this.wins.reduce(
      (wPrev: number, wCurr: KumuWinData) => wPrev + wCurr.payout?.rawPay || 0,
      0,
    );
  }

  public getStopsAndSymbolsForReel(
    type: KumuReelType,
    index: number,
  ): { stopIndex: number; symbols: string[] } {
    for (let i = 0; i < this.reels.length; i++) {
      const reel = this.reels[i];
      if (reel.reelType === type) {
        if (reel.reelIndex === index) {
          return {
            stopIndex: reel.stopIndex,
            symbols: reel.symbols,
          };
        }
      }
    }
  }
}
