import { KumuWheelData } from '@kumu/services/comms/schema/response/kumu-wager-feature-schema';
import {
  KumuSymbolPosition,
  KumuWinData,
  KumuWinDirection,
  KumuWinPayoutData,
} from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';

export class KumuWheelWin implements KumuWinData {
  readonly type: string = 'KumuWheelWin';
  readonly direction: KumuWinDirection = KumuWinDirection.NONE;
  readonly symbol: string = '';
  readonly positions: KumuSymbolPosition[] = [];
  readonly ofAKind: number = 0;
  linkedWins?: KumuWinData[];
  payout: KumuWinPayoutData;
  wheel: KumuWheelData;
}
