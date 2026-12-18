import {
  KumuRemoveData,
  KumuSymbolPosition,
} from '../../schema/response/kumu-wager-response-data-schema';

export class KumuSymbolRemovalTransform implements KumuRemoveData {
  public readonly type: string = 'KumuSymbolRemovalTransform';
  public symbol: string;
  public position: KumuSymbolPosition;
}
