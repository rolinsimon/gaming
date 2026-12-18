import {
  KumuSymbolPosition,
  KumuWinData,
} from '../../schema/response/kumu-wager-response-data-schema';

export interface KumuCardResult {
  id: string;
  keyId: string;
  rarity: string;
  description: string;
}

export interface KumuCardResultRoyalRemove extends KumuCardResult {
  idRemove: string;
}
export interface KumuCardResultExtraSpin extends KumuCardResult {
  position: KumuSymbolPosition[];
  scatter: string;
}
export interface KumuCardResultFruitMultiplier extends KumuCardResult {
  multiplier: string;
  prevMultiplier: string | string[];
  newMultiplier: string;
}
export interface KumuCardResultStationMultiplier extends KumuCardResult {
  position: KumuSymbolPosition[];
  multiplier: string;
  operation: string;
  prevMultiplier: string | string[];
  newMultiplier: string | string[];
}

export class KumuCardWin implements KumuWinData {
  public readonly type: string = 'CardWin';
  public symbol: string;
  public positions: KumuSymbolPosition[];

  constructor(
    public cardRarity: string,
    public cardId: string,
    public result: KumuCardResult,
    kumuPosition: KumuSymbolPosition = undefined,
    symbolId: string = undefined
  ) {
    // super();
    // this.direction = KumuWinDirection.NONE;
    this.positions = [];
    this.symbol = '';
    if (kumuPosition !== undefined) {
      this.symbol = symbolId;
      this.positions = [kumuPosition];
    }
    // this.ofAKind = 1;
    // this.ways = 0;
    // this.payout = {
    //   multiplier: 0,
    //   rawPay: 0,
    //   amount: 0,
    //   groupCount: 1,
    // };
  }
}
