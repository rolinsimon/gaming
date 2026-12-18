import { KumuSymbolPosition, KumuWinData, KumuWinDirection, KumuWinPayoutData } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';

export class KumuMaxWin implements KumuWinData {
  readonly type: string = 'KumuMaxWin';
  readonly direction: KumuWinDirection = KumuWinDirection.NONE;
  readonly symbol: string = '';
  readonly positions: KumuSymbolPosition[] = [];
  readonly ofAKind: number = 0;
  linkedWins?: KumuWinData[];
  payout: KumuWinPayoutData;
}