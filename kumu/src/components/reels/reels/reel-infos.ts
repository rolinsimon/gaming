import { KumuReelType } from '@kumu/components/reels/reels-props';

export interface IReelInfos {
  type: KumuReelType;
  index: number;
  windowSize: number;
  windowBleed: number;
  windowIndex: number;
  landingSymbolStartIndex: number;
  landingSymbolEndIndex: number;
  hiddenIncomingSymbolCount: number;
  anticipationAllowed: boolean;
}
