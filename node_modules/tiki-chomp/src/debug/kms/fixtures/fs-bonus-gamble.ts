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

const heldScatters = [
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
    reelIndex: 2,
    symbolIndex: 2,
    symbolId: 'S',
  },
];

const blankBelt = {
  reelType: KumuReelType.BoosterBeltReel,
  reelIndex: 0,
  reelSet: 'default',
  stopIndex: 0,
  symbols: ['BL', 'BL', 'BL', 'BL', 'BL'],
};

/** Trigger 20 + first FS 40. Double-or-nothing uses this as amountFrom. */
export const bonusGambleAmountFrom = 60;

/**
 * Quiet 9 FS, first FS pays carried 2×, rest dead, then bonus gamble.
 *
 * Drop 1  (base)
 *   Belt  BL BL BL BL BL
 *   Grid  S Q S
 *         Q Q Q    line 0
 *         S K K    3 S → awarded 9
 *
 * Drop 2  quiet award. Trail 2× carries in.
 *
 * Drop 3  freeSpin 1 — Queen top at 2×
 *
 * Drops 4–11  freeSpins 2–9 — dead, remaining 0.
 */
export function createBonusGambleFixture(
  outcome: 'win' | 'lose',
): IKmsFixtureMockDefinition {
  const amountTo = outcome === 'win' ? bonusGambleAmountFrom * 2 : 0;
  const won = outcome === 'win';

  return {
    id: won ? 'fs-bonus-gamble-win' : 'fs-bonus-gamble-lose',
    label: won ? 'FS - Bonus Gamble Win' : 'FS - Bonus Gamble Lose',
    tags: [
      'base',
      'win',
      'scatter',
      'collect-meter',
      'free-spins',
      'gamble',
      outcome,
    ],
    actions: [KumuAction.wager],
    message: won
      ? 'Quiet 9 FS (total 60); Collect or Gamble — gamble doubles to 120'
      : 'Quiet 9 FS (total 60); Collect or Gamble — gamble loses to 0',
    response: {
      wager: {
        financial: {
          totalBet: 1,
          totalWin: amountTo,
          balance: {
            start: 500000,
            end: 500000 - 1 + amountTo,
          },
        },
        spinIndex: 0,
        spin: [
          {
            type: 'spin',
            reels: [
              blankBelt,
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
                symbols: ['S', 'Q', 'K'],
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
              blankBelt,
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
                symbols: ['4', 'K', '5'],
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
                ofAKind: 3,
                positions: heldScatters,
                bonusGameId: 'freeSpins',
                bonusGameName: 'Free Spins',
                freeSpinsAwarded: 9,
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
                delta: 0,
                current: 2,
              },
              activations: [],
              collectMeter: {
                symbol: 'S',
                collected: 3,
                required: 3,
                awarded: 9,
              },
            },
            freeSpins: {
              total: 9,
              played: 0,
              awarded: 9,
              remaining: 9,
            },
          },
          {
            type: 'freeSpin',
            reels: [
              blankBelt,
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
                  amount: 40,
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
            },
            cascade: {
              clearMode: 'allVisible',
              positions: allStandardWindowCells(),
            },
            freeSpins: {
              total: 9,
              played: 1,
              awarded: 0,
              remaining: 8,
            },
          },
          ...remainingDeadFreeSpins({
            afterPlayed: 1,
            total: 9,
            trail: 3,
          }),
        ],
      },
      gamble: {
        response: {
          choice: 'gamble',
          outcome,
          multiplier: 2,
          amountFrom: bonusGambleAmountFrom,
          amountTo,
        },
      },
    },
  };
}
