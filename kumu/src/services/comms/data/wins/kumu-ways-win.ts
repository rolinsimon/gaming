import {
  KumuWaysWinData,
  KumuWinDirection,
  KumuSymbolPosition,
  KumuWinPayoutData,
  KumuWinData,
} from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';

export class KumuWaysWin implements KumuWaysWinData {
  public readonly type: string = 'KumuWaysWin';
  public ways: number;
  public direction: KumuWinDirection;
  public symbol: string;
  public positions: KumuSymbolPosition[];
  public ofAKind: number;
  public payout: KumuWinPayoutData;
  public shouldCascade: boolean;
  public linkedWins: KumuWinData[];

  constructor() {
    this.linkedWins = [];
  }
}
