import { KumuWinData } from '../../schema/response/kumu-wager-response-data-schema';

export interface KumuCardResult {
  id: string;
  keyId: string;
  rarity: string;
  description: string;
}
export class KumuPackLuckWin implements KumuWinData {
  public readonly type: string = 'PackLuckWin';

  constructor(
    public name: string,
    public size: string,
    public cardsCount: number
  ) {}
}
