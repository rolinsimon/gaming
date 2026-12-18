import { KumuReelType } from '@kumu/components/reels/reels-props';

export const nonWinningReels: {
  [KumuReelType.BoosterBeltReel]: string[][];
  [KumuReelType.StandardReel]: string[][];
}[] = [
  {
    [KumuReelType.BoosterBeltReel]: [['CH5', 'RK', 'RQ', 'BH', 'CH10']],
    [KumuReelType.StandardReel]: [
      ['K', '1', '2'],
      ['S', '5', '5'],
      ['1', '4', 'A'],
    ],
  },
  {
    [KumuReelType.BoosterBeltReel]: [['CH10', 'RK', 'BL', 'BH', 'CH25']],
    [KumuReelType.StandardReel]: [
      ['A', '1', '1'],
      ['1', '4', 'A'],
      ['K', '4', '2'],
    ],
  },
  {
    [KumuReelType.BoosterBeltReel]: [['CH10', 'RK', 'BL', 'BH', 'RK']],
    [KumuReelType.StandardReel]: [
      ['K', 'A', '2'],
      ['Q', '1', '1'],
      ['5', 'Q', '4'],
    ],
  },
];
