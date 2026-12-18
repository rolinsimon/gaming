import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuAction } from '@kumu/services/comms/schema/request/kumu-action-data';
import { KumuWinDirection } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';

import {
  allStandardWindowCells,
  allStandardWindowCellsExcept,
  IKmsFixtureMockDefinition,
  noFreeSpins,
  remainingDeadFreeSpins,
  stationActivation,
} from '../kms-fixture';

const queenTopLine = {
  type: 'lines' as const,
  direction: KumuWinDirection.LEFT_TO_RIGHT,
  symbol: 'Q',
  lineIndex: 1,
  ofAKind: 3,
  positions: [
    {
      reelType: KumuReelType.StandardReel,
      reelIndex: 0,
      symbolIndex: 0,
      symbolId: 'Q',
    },
    {
      reelType: KumuReelType.StandardReel,
      reelIndex: 1,
      symbolIndex: 0,
      symbolId: 'Q',
    },
    {
      reelType: KumuReelType.StandardReel,
      reelIndex: 2,
      symbolIndex: 0,
      symbolId: 'Q',
    },
  ],
};

const queenMiddleLine = {
  type: 'lines' as const,
  direction: KumuWinDirection.LEFT_TO_RIGHT,
  symbol: 'Q',
  lineIndex: 0,
  ofAKind: 3,
  positions: [
    {
      reelType: KumuReelType.StandardReel,
      reelIndex: 0,
      symbolIndex: 1,
      symbolId: 'Q',
    },
    {
      reelType: KumuReelType.StandardReel,
      reelIndex: 1,
      symbolIndex: 1,
      symbolId: 'Q',
    },
    {
      reelType: KumuReelType.StandardReel,
      reelIndex: 2,
      symbolIndex: 1,
      symbolId: 'Q',
    },
  ],
};

const firstChompScatters = [
  {
    reelType: KumuReelType.StandardReel,
    reelIndex: 0,
    symbolIndex: 0,
    symbolId: 'S',
  },
  {
    reelType: KumuReelType.StandardReel,
    reelIndex: 0,
    symbolIndex: 2,
    symbolId: 'S',
  },
  {
    reelType: KumuReelType.StandardReel,
    reelIndex: 2,
    symbolIndex: 0,
    symbolId: 'S',
  },
];

const secondChompScatters = [
  {
    reelType: KumuReelType.StandardReel,
    reelIndex: 0,
    symbolIndex: 1,
    symbolId: 'S',
  },
  {
    reelType: KumuReelType.StandardReel,
    reelIndex: 0,
    symbolIndex: 2,
    symbolId: 'S',
  },
  {
    reelType: KumuReelType.StandardReel,
    reelIndex: 1,
    symbolIndex: 1,
    symbolId: 'S',
  },
  {
    reelType: KumuReelType.StandardReel,
    reelIndex: 2,
    symbolIndex: 2,
    symbolId: 'S',
  },
];

const quietDropScatters = [
  {
    reelType: KumuReelType.StandardReel,
    reelIndex: 0,
    symbolIndex: 1,
    symbolId: 'S',
  },
  {
    reelType: KumuReelType.StandardReel,
    reelIndex: 0,
    symbolIndex: 2,
    symbolId: 'S',
  },
  {
    reelType: KumuReelType.StandardReel,
    reelIndex: 1,
    symbolIndex: 2,
    symbolId: 'S',
  },
  {
    reelType: KumuReelType.StandardReel,
    reelIndex: 2,
    symbolIndex: 2,
    symbolId: 'S',
  },
];

/**
 * Two CHOMPs bank scatters, then a quiet board awards FS.
 * First collect is table 9. Second collect is table 12.
 * CHOMP skips S; the next grid keeps them at the highest reel indices.
 *
 * Drop 1
 *   Belt  BL BL BL BL BL
 *   Grid  S Q S
 *         Q Q Q    line 0
 *         S K A    3 S → trail 3 / awarded 9
 *
 * Drop 2  (trail 2×)
 *   Belt  BL BL BL BL BL
 *   Grid  Q Q Q    line 1
 *         S S 5    +1 S → trail 4 / awarded 12
 *         S 5 S
 *
 * Drop 3  quiet. KumuFreeSpinWin, freeSpins.awarded 12.
 *   Belt  BL BL BL BL BL
 *   Grid  2 4 2
 *         S K 5
 *         S S S
 *
 * Drop 4  freeSpin 1 — Queen top at carried 3×. Fresh grid, no S.
 *   Belt  BL BL BL BL BL
 *   Grid  Q Q Q    line 1
 *         5 5 2
 *         2 K 4
 *
 * Drops 5–15  freeSpins 2–12 — dead, trail stays 4×, remaining 0.
 */
export const baseScatterCollectFs: IKmsFixtureMockDefinition = {
  id: 'base-scatter-collect-fs',
  label: 'Base - Scatter Collect then FS',
  tags: ['base', 'lines', 'scatter', 'win', 'collect-meter', 'free-spins'],
  actions: [KumuAction.wager],
  message:
    'Two CHOMPs collect 3 then 4 scatters (9 then 12 FS); quiet award then all 12 FS to Idle',
  response: {
    wager: {
      financial: {
        totalBet: 1,
        totalWin: 120,
        balance: { start: 500000, end: 500119 },
      },
      spinIndex: 0,
      spin: [
        {
          type: 'spin',
          reels: [
            {
              reelType: KumuReelType.BoosterBeltReel,
              reelIndex: 0,
              reelSet: 'default',
              stopIndex: 0,
              symbols: ['BL', 'BL', 'BL', 'BL', 'BL'],
            },
            {
              reelType: KumuReelType.StandardReel,
              reelIndex: 0,
              reelSet: 'default',
              stopIndex: 0,
              symbols: ['S', 'Q', 'S'],
            },
            {
              reelType: KumuReelType.StandardReel,
              reelIndex: 1,
              reelSet: 'default',
              stopIndex: 1,
              symbols: ['Q', 'Q', 'K'],
            },
            {
              reelType: KumuReelType.StandardReel,
              reelIndex: 2,
              reelSet: 'default',
              stopIndex: 2,
              symbols: ['S', 'Q', 'A'],
            },
          ],
          wins: [
            {
              ...queenMiddleLine,
              payout: {
                multiplier: 1,
                rawPay: 20,
                amount: 20,
                groupCount: 1,
              },
            },
            {
              type: 'scatter',
              direction: KumuWinDirection.NONE,
              symbol: 'S',
              ofAKind: 3,
              positions: firstChompScatters,
              freeSpinsAwarded: 0,
              payout: {
                multiplier: 0,
                rawPay: 0,
                amount: 0,
                groupCount: 1,
              },
            },
          ],
          features: {
            globalMultiplier: {
              previous: 1,
              delta: 1,
              current: 2,
            },
            activations: [stationActivation('BL')],
            collectMeter: {
              symbol: 'S',
              collected: 3,
              required: 3,
              awarded: 9,
            },
          },
          cascade: {
            clearMode: 'allVisible',
            positions: allStandardWindowCellsExcept(firstChompScatters),
          },
          freeSpins: { ...noFreeSpins },
        },
        {
          type: 'cascade',
          reels: [
            {
              reelType: KumuReelType.BoosterBeltReel,
              reelIndex: 0,
              reelSet: 'default',
              stopIndex: 0,
              symbols: ['BL', 'BL', 'BL', 'BL', 'BL'],
            },
            {
              reelType: KumuReelType.StandardReel,
              reelIndex: 0,
              reelSet: 'default',
              stopIndex: 0,
              symbols: ['Q', 'S', 'S'],
            },
            {
              reelType: KumuReelType.StandardReel,
              reelIndex: 1,
              reelSet: 'default',
              stopIndex: 1,
              symbols: ['Q', 'S', '5'],
            },
            {
              reelType: KumuReelType.StandardReel,
              reelIndex: 2,
              reelSet: 'default',
              stopIndex: 2,
              symbols: ['Q', '5', 'S'],
            },
          ],
          wins: [
            {
              ...queenTopLine,
              payout: {
                multiplier: 1,
                rawPay: 20,
                amount: 40,
                groupCount: 1,
              },
            },
            {
              type: 'scatter',
              direction: KumuWinDirection.NONE,
              symbol: 'S',
              ofAKind: 4,
              positions: secondChompScatters,
              freeSpinsAwarded: 0,
              payout: {
                multiplier: 0,
                rawPay: 0,
                amount: 0,
                groupCount: 1,
              },
            },
          ],
          features: {
            globalMultiplier: {
              previous: 2,
              delta: 1,
              current: 3,
            },
            activations: [stationActivation('BL')],
            collectMeter: {
              symbol: 'S',
              collected: 4,
              required: 3,
              awarded: 12,
            },
          },
          cascade: {
            clearMode: 'allVisible',
            positions: allStandardWindowCellsExcept(secondChompScatters),
          },
          freeSpins: { ...noFreeSpins },
        },
        {
          type: 'cascade',
          reels: [
            {
              reelType: KumuReelType.BoosterBeltReel,
              reelIndex: 0,
              reelSet: 'default',
              stopIndex: 0,
              symbols: ['BL', 'BL', 'BL', 'BL', 'BL'],
            },
            {
              reelType: KumuReelType.StandardReel,
              reelIndex: 0,
              reelSet: 'default',
              stopIndex: 0,
              symbols: ['2', 'S', 'S'],
            },
            {
              reelType: KumuReelType.StandardReel,
              reelIndex: 1,
              reelSet: 'default',
              stopIndex: 1,
              symbols: ['4', 'K', 'S'],
            },
            {
              reelType: KumuReelType.StandardReel,
              reelIndex: 2,
              reelSet: 'default',
              stopIndex: 2,
              symbols: ['2', '5', 'S'],
            },
          ],
          wins: [
            {
              type: 'scatter',
              direction: KumuWinDirection.NONE,
              symbol: 'S',
              ofAKind: 4,
              positions: quietDropScatters,
              bonusGameId: 'freeSpins',
              bonusGameName: 'Free Spins',
              freeSpinsAwarded: 12,
              payout: {
                multiplier: 0,
                rawPay: 0,
                amount: 0,
                groupCount: 1,
              },
            },
          ],
          features: {
            globalMultiplier: {
              previous: 3,
              delta: 0,
              current: 3,
            },
            activations: [],
            collectMeter: {
              symbol: 'S',
              collected: 4,
              required: 3,
              awarded: 12,
            },
          },
          freeSpins: {
            total: 12,
            played: 0,
            awarded: 12,
            remaining: 12,
          },
        },
        {
          type: 'freeSpin',
          reels: [
            {
              reelType: KumuReelType.BoosterBeltReel,
              reelIndex: 0,
              reelSet: 'default',
              stopIndex: 0,
              symbols: ['BL', 'BL', 'BL', 'BL', 'BL'],
            },
            {
              reelType: KumuReelType.StandardReel,
              reelIndex: 0,
              reelSet: 'default',
              stopIndex: 0,
              symbols: ['Q', '5', '2'],
            },
            {
              reelType: KumuReelType.StandardReel,
              reelIndex: 1,
              reelSet: 'default',
              stopIndex: 1,
              symbols: ['Q', '5', 'K'],
            },
            {
              reelType: KumuReelType.StandardReel,
              reelIndex: 2,
              reelSet: 'default',
              stopIndex: 2,
              symbols: ['Q', '2', '4'],
            },
          ],
          wins: [
            {
              ...queenTopLine,
              payout: {
                multiplier: 1,
                rawPay: 20,
                amount: 60,
                groupCount: 1,
              },
            },
          ],
          features: {
            globalMultiplier: {
              previous: 3,
              delta: 1,
              current: 4,
            },
            activations: [stationActivation('BL')],
          },
          cascade: {
            clearMode: 'allVisible',
            positions: allStandardWindowCells(),
          },
          freeSpins: {
            total: 12,
            played: 1,
            awarded: 0,
            remaining: 11,
          },
        },
        ...remainingDeadFreeSpins({
          afterPlayed: 1,
          total: 12,
          trail: 4,
        }),
      ],
    },
  },
};
