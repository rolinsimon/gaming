import {
  IBabylonPosition,
  KumuReelType,
} from "@kumu/components/reels/reels-props";

export const getSymbolCloneName = (
  position: IBabylonPosition,
  symbolId: string,
): string => {
  const name = getSymbolReelNameFromPosition(position);

  if (["1", "2", "3", "4", "5", "6"].includes(symbolId)) {
    symbolId = `${symbolId}_movable`;
  }

  return `${name}_${symbolId}`;
};

export const getSymbolReelName = (
  reelType: KumuReelType,
  reelIndex: number,
  symbolIndex: number,
): string => {
  return `${reelType}_${reelIndex}_${symbolIndex}`;
};

export const getSymbolReelNameFromPosition = (
  position: IBabylonPosition,
): string => {
  const { reelType, reelIndex, symbolIndex } = position;

  return getSymbolReelName(reelType, reelIndex, symbolIndex);
};
