import {
  KumuSymbolPosition,
  KumuTransformData,
} from '../../schema/response/kumu-wager-response-data-schema';

export class KumuSymbolRewriteTransform implements KumuTransformData {
  public readonly type: string = 'KumuSymbolRewriteTransform';
  public symbolFrom: string;
  public symbolTo: string;
  public position: KumuSymbolPosition;
  public feature: string;
}
