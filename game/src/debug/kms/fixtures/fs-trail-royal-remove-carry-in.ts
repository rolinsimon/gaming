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

/**
 * Ace-remove and a 2× trail carry from the quiet FS award into free spins.
 * First FS pays the carried 2×. Ace never returns.
 *
 * Drop 1  (base)
 *   Belt  BL BL RA BL BL    station RA
 *   Grid  S Q S
 *         Q Q Q    line 0
 *         S K K    3 S → trail 3 / awarded 9
 *
 * Drop 2  quiet award. Trail 2× and removed A carry in.
 *   Belt  BL BL BL BL BL
 *   Grid  2 S S
 *         4 K 5
 *         2 5 S
 *
 * Drop 3  freeSpin 1 — Queen top at 2×. Fresh grid, no S.
 *   Belt  BL BL BL BL BL
 *   Grid  Q Q Q    line 1
 *         5 5 2
 *         2 K 4
 *
 * Drops 4–11  freeSpins 2–9 — dead, Ace still gone, trail stays 3×.
 */
export const fsTrailRoyalRemoveCarryIn: IKmsFixtureMockDefinition = {
  id: 'fs-trail-royal-remove-carry-in',
  label: 'FS - Trail + Royal-Remove Carry-In',
  tags: [
    'base',
    'royal-remove',
    'win',
    'activation',
    'scatter',
    'collect-meter',
    'free-spins',
    'trail',
    'carry-in',
  ],
  actions: [KumuAction.wager],
  message:
    'RA + 3 scatters, quiet 9 FS award; first FS pays carried 2×, then all 9 FS to Idle',
  response: {
    wager: {
      financial: {
        totalBet: 1,
        totalWin: 60,
        balance: { start: 500000, end: 500059 },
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
              symbols: ['BL', 'BL', 'RA', 'BL', 'BL'],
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
              type: 'symbolRemoval',
              symbol: 'A',
              ofAKind: 1,
              positions: [],
              payout: {
                multiplier: 0,
                rawPay: 0,
                amount: 0,
                groupCount: 0,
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
            removedSymbols: ['A'],
            activations: [
              {
                symbol: 'RA',
                position: {
                  reelType: KumuReelType.BoosterBeltReel,
                  reelIndex: 0,
                  symbolIndex: 2,
                  symbolId: 'RA',
                },
                mode: 'station',
                effects: [{ kind: 'symbolRemoval', symbol: 'A' }],
              },
            ],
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
            removedSymbols: ['A'],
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
            removedSymbols: ['A'],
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
          removedSymbols: ['A'],
        }),
      ],
    },
  },
};
