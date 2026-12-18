import { HacksawCasino } from '@hacksaw/schema/hs-casino-schema';
import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuSymbolId } from '@kumu/core-enums';
import { KumuSymbolPosition } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { hsDecodeGrid } from './hs-decode-grid';

export const hsParseGrid = (
  encodedString: string,
  actions: HacksawCasino.Wager.Action[],
  hacksawCasinoSymbolMap: Record<string, KumuSymbolId>,
  symPosFromGridIndex: Record<number, KumuSymbolPosition>,
): string[][] => {
  const ids = hsDecodeGrid(encodedString);

  const reels: string[][] = [];

  ids.forEach((id, index) => {
    const kumuId = hacksawCasinoSymbolMap[id];
    const symPos = symPosFromGridIndex[index];

    const reelIndex =
      symPos.reelType === KumuReelType.BoosterBeltReel
        ? symPos.reelIndex
        : symPos.reelIndex + 1;

    if (!reels[reelIndex]) {
      reels[reelIndex] = [];
    }
    reels[reelIndex][symPos.symbolIndex] = kumuId;
  });

  const nextSymbolsAction = actions?.find(
    (action: HacksawCasino.Wager.Action) => action.at === 'nextSymbols',
  );
  if (nextSymbolsAction) {
    (nextSymbolsAction?.data?.i as string[])?.forEach(
      (id: string, reelIndex: number) => {
        const kumuId = hacksawCasinoSymbolMap[id];
        reels[reelIndex].unshift(kumuId);
      },
    );
  }

  return reels;
};
