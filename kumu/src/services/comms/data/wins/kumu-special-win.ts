import {
  KumuWaysWinData,
  KumuWinDirection,
  KumuSymbolPosition,
  KumuWinPayoutData,
  KumuWinData,
} from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';

export class KumuSpecialWin implements KumuWaysWinData {
  public readonly type: string = 'KumuSpecialWin';
  public ways: number;
  public direction: KumuWinDirection;
  public symbol: string;
  public positions: KumuSymbolPosition[];
  public ofAKind: number;
  public payout: KumuWinPayoutData;
  public linkedWins: KumuWinData[];

  constructor() {
    this.linkedWins = [];
  }
}
