import {
  KumuScatterWinData,
  KumuWinDirection,
  KumuSymbolPosition,
  KumuWinPayoutData,
} from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';

export class KumuFreeSpinRetrigger implements KumuScatterWinData {
  public readonly type: string = 'KumuFreeSpinRetrigger';
  public bonusGameId: string;
  public bonusGameName: string;
  public direction: KumuWinDirection;
  public symbol: string;
  public positions: KumuSymbolPosition[];
  public ofAKind: number;
  public payout: KumuWinPayoutData;
  public shouldCascade: boolean;
  public freeSpinsAwarded: number;
}
