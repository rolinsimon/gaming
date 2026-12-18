import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuAction } from '@kumu/services/comms/schema/request/kumu-action-data';
import { KumuWinDirection } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';

import {
  allStandardWindowCellsExcept,
  IKmsFixtureMockDefinition,
  noFreeSpins,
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

const scatterCells = [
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

/**
 * Queen middle line and three scatters on the same drop. CHOMP skips S.
 * The next grid keeps those S at the highest reel indices. Bonus does
 * not start — drop 2 is dead.
 *
 * Drop 1
 *   Belt  BL BL BL BL BL
 *   Grid  S Q S
 *         Q Q Q    line 0
 *         S K A    3 S → trail 3 / awarded 9
 *
 * Drop 2
 *   Belt  BL BL BL BL BL
 *   Grid  2 4 2
 *         S A 5
 *         S K S
 */
export const baseLineWinScatters: IKmsFixtureMockDefinition = {
  id: 'base-line-win-scatters',
  label: 'Base - Line Win + Scatters',
  tags: ['base', 'lines', 'scatter', 'win', 'collect-meter'],
  actions: [KumuAction.wager],
  message:
    'Base Queen middle line plus three scatters: chomp, meter, respin, no FS intro',
  response: {
    wager: {
      financial: {
        totalBet: 1,
        totalWin: 20,
        balance: { start: 500000, end: 500019 },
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
              positions: scatterCells,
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
            positions: allStandardWindowCellsExcept(scatterCells),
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
              symbols: ['4', 'A', 'K'],
            },
            {
              reelType: KumuReelType.StandardReel,
              reelIndex: 2,
              reelSet: 'default',
              stopIndex: 2,
              symbols: ['2', '5', 'S'],
            },
          ],
          wins: [],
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
          freeSpins: { ...noFreeSpins },
        },
      ],
    },
  },
};
