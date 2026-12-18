import {
  KumuLinesWinData,
  KumuWinDirection,
  KumuSymbolPosition,
  KumuWinPayoutData,
} from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';

export class KumuLinesWin implements KumuLinesWinData {
  public readonly type: string = 'KumuLinesWin';
  public index: number;
  public direction: KumuWinDirection;
  public symbol: string;
  public positions: KumuSymbolPosition[];
  public ofAKind: number;
  public payout: KumuWinPayoutData;
}
