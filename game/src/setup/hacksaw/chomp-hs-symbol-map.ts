import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuSymbolId } from '@kumu/core-enums';
import { KumuSymbolPosition } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';

/** Belt-only Chomp ids — not in the kumu enum. */
export const ChompSymbolId = {
  Chilli5: 'CH5' as KumuSymbolId,
  Chilli10: 'CH10' as KumuSymbolId,
  Chilli25: 'CH25' as KumuSymbolId,
  GoldenApple: 'GA' as KumuSymbolId,
  RemoveAce: 'RA' as KumuSymbolId,
  RemoveKing: 'RK' as KumuSymbolId,
  RemoveQueen: 'RQ' as KumuSymbolId,
  BlackHole: 'BH' as KumuSymbolId,
  Blank: 'BL' as KumuSymbolId,
  MaxWinWheel: 'MW' as KumuSymbolId,
} as const;

/** Placeholder Hacksaw numeric ids until math lands. */
export const ChompSymbolIdMap: Record<string, KumuSymbolId> = {
  '1': KumuSymbolId.Queen,
  '2': KumuSymbolId.King,
  '3': KumuSymbolId.Ace,
  '4': KumuSymbolId.Pineapple,
  '5': KumuSymbolId.Watermelon,
  '6': KumuSymbolId.Dragonfruit,
  '7': KumuSymbolId.Passionfruit,
  '12': KumuSymbolId.Scatter,
  '13': ChompSymbolId.Blank,
  '14': ChompSymbolId.GoldenApple,
  '15': ChompSymbolId.MaxWinWheel,
  '16': ChompSymbolId.BlackHole,
  '21': ChompSymbolId.RemoveQueen,
  '22': ChompSymbolId.RemoveKing,
  '23': ChompSymbolId.RemoveAce,
  '30': ChompSymbolId.Chilli5,
  '31': ChompSymbolId.Chilli10,
  '32': ChompSymbolId.Chilli25,
};

export const ChompSymbolNameMap: Record<string, KumuSymbolId> = {
  Queen: ChompSymbolIdMap['1'],
  King: ChompSymbolIdMap['2'],
  Ace: ChompSymbolIdMap['3'],
  Pineapple: ChompSymbolIdMap['4'],
  Watermelon: ChompSymbolIdMap['5'],
  Dragonfruit: ChompSymbolIdMap['6'],
  Passionfruit: ChompSymbolIdMap['7'],
  Scatter: ChompSymbolIdMap['12'],
  Blank: ChompSymbolIdMap['13'],
  GoldenApple: ChompSymbolIdMap['14'],
  MaxWinWheel: ChompSymbolIdMap['15'],
  BlackHole: ChompSymbolIdMap['16'],
  RemoveQueen: ChompSymbolIdMap['21'],
  RemoveKing: ChompSymbolIdMap['22'],
  RemoveAce: ChompSymbolIdMap['23'],
  Chilli5: ChompSymbolIdMap['30'],
  Chilli10: ChompSymbolIdMap['31'],
  Chilli25: ChompSymbolIdMap['32'],
};

/**
 * 14-cell placeholder grid:
 * 0-4 belt left→right, 5-13 standard row-major 3x3.
 */
export const ChompSymPosFromGridIndex: Record<number, KumuSymbolPosition> = {
  // 0: { reelType: KumuReelType.BoosterBeltReel, reelIndex: 0, symbolIndex: 0 },
  // 1: { reelType: KumuReelType.BoosterBeltReel, reelIndex: 0, symbolIndex: 1 },
  // 2: { reelType: KumuReelType.BoosterBeltReel, reelIndex: 0, symbolIndex: 2 },
  // 3: { reelType: KumuReelType.BoosterBeltReel, reelIndex: 0, symbolIndex: 3 },
  // 4: { reelType: KumuReelType.BoosterBeltReel, reelIndex: 0, symbolIndex: 4 },
  0: { reelType: KumuReelType.StandardReel, reelIndex: 0, symbolIndex: 0 },
  1: { reelType: KumuReelType.StandardReel, reelIndex: 1, symbolIndex: 0 },
  2: { reelType: KumuReelType.StandardReel, reelIndex: 2, symbolIndex: 0 },
  3: { reelType: KumuReelType.StandardReel, reelIndex: 0, symbolIndex: 1 },
  4: { reelType: KumuReelType.StandardReel, reelIndex: 1, symbolIndex: 1 },
  5: { reelType: KumuReelType.StandardReel, reelIndex: 2, symbolIndex: 1 },
  6: { reelType: KumuReelType.StandardReel, reelIndex: 0, symbolIndex: 2 },
  7: { reelType: KumuReelType.StandardReel, reelIndex: 1, symbolIndex: 2 },
  8: { reelType: KumuReelType.StandardReel, reelIndex: 2, symbolIndex: 2 },
};

export const ChompBoosterBeltRemap: Record<string, number> = {
  // '0': -2,
  // '1': -1,
  // '2': 0,
  // '3': 1,
  // '4': 2,
};
