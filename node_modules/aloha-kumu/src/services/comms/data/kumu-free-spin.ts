import {
  KumuReelData,
  KumuWinData,
} from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { KumuSpin } from './kumu-spin';

export interface KumuFreeSpinsData {
  index?: number;
  total: number;
  awarded: number;
  played: number;
  remaining: number;
}

export class KumuFreeSpin extends KumuSpin {
  public declare freeSpins: KumuFreeSpinsData;

  constructor(
    public reels: KumuReelData[] = [],
    public wins: KumuWinData[] = []
  ) {
    super(reels, wins);
    this.freeSpins = {
      total: undefined,
      played: undefined,
      awarded: undefined,
      remaining: undefined,
    };
  }
}
