import { KumuSymbolId } from '@kumu/core-enums';
import { KumuSymbolPosition } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';

export const hsMaskToKumuPositions = (
  mask: string,
  ids: string[],
  hacksawCasinoSymbolMap: Record<string, KumuSymbolId>,
  symPosFromGridIndex: Record<number, KumuSymbolPosition>,
  mbRemap: Record<string, number>
): KumuSymbolPosition[] => {
  const positions: KumuSymbolPosition[] = [];

  mask.split('').forEach((position: string, index: number) => {
    if (position === '1') {
      const symbolPos = hsIndexToKumuPosition(
        index,
        symPosFromGridIndex,
        mbRemap
      );
      if (ids !== undefined && ids[index] !== undefined) {
        symbolPos.symbolId = hacksawCasinoSymbolMap[ids[index]];
      }
      positions.push(symbolPos);
    }
  });
  return positions;
};

export const hsIndexToKumuPosition = (
  index: number,
  symPosFromGridIndex: Record<number, KumuSymbolPosition>,
  mbRemap: Record<string, number>
): KumuSymbolPosition => {
  const { reelType, reelIndex } = symPosFromGridIndex[index];
  let { symbolIndex } = symPosFromGridIndex[index];
  // if we need to remap to our booster belt reel
  if (String(index) in mbRemap) {
    const remap = mbRemap[String(index)];
    symbolIndex = remap;
  }

  return {
    reelType,
    reelIndex,
    symbolIndex,
  };
};
