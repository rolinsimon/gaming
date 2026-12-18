import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuAction } from '@kumu/services/comms/schema/request/kumu-action-data';
import { KumuWinDirection } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';

import {
  allStandardWindowCells,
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

const beltPosition = (symbolIndex: number, symbolId: string) => ({
  reelType: KumuReelType.BoosterBeltReel,
  reelIndex: 0,
  symbolIndex,
  symbolId,
});

/**
 * Queen middle line, Black Hole in the station. Every visible belt cell is
 * sucked into the mouth, including the blank. CH5 + CH10 stack, RA removes
 * Ace. Trail +1 line +15 chilli. CHOMP-all. Drop 2 is a full new belt.
 *
 * Drop 1
 *   Belt  CH5 RA BH CH10 BL    station BH
 *   Grid  K A K
 *         Q Q Q    line 0
 *         A K A
 *
 * Drop 2  (trail 17×, Ace banned)
 *   Belt  BL BL BL BL BL
 *   Grid  K Q K
 *         Q Q Q    line 0
 *         5 K 5
 *
 * Drop 3
 *   Belt  BL BL BL BL BL
 *   Grid  2 4 2
 *         5 K 5
 *         4 2 4
 */
export const baseBlackHole: IKmsFixtureMockDefinition = {
  id: 'base-black-hole',
  label: 'Base - Black Hole',
  tags: ['base', 'black-hole', 'win', 'activation', 'trail'],
  actions: [KumuAction.wager],
  message:
    'Base Queen middle line, Black Hole sucks the whole BoosterBelt into the mouth',
  response: {
    wager: {
      financial: {
        totalBet: 1,
        totalWin: 360,
        balance: { start: 500000, end: 500260 },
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
              symbols: ['CH5', 'RA', 'BH', 'CH10', 'BL'],
            },
            {
              reelType: KumuReelType.StandardReel,
              reelIndex: 0,
              reelSet: 'default',
              stopIndex: 0,
              symbols: ['K', 'Q', 'A'],
            },
            {
              reelType: KumuReelType.StandardReel,
              reelIndex: 1,
              reelSet: 'default',
              stopIndex: 1,
              symbols: ['A', 'Q', 'K'],
            },
            {
              reelType: KumuReelType.StandardReel,
              reelIndex: 2,
              reelSet: 'default',
              stopIndex: 2,
              symbols: ['K', 'Q', 'A'],
            },
          ],
          removes: [
            {
              symbol: '2',
              position: {
                reelType: KumuReelType.StandardReel,
                reelIndex: 0,
                symbolIndex: 0,
                symbolId: 'K',
              },
            },
            {
              symbol: 'Q',
              position: {
                reelType: KumuReelType.StandardReel,
                reelIndex: 0,
                symbolIndex: 1,
                symbolId: 'Q',
              },
            },
            {
              symbol: '5',
              position: {
                reelType: KumuReelType.StandardReel,
                reelIndex: 0,
                symbolIndex: 2,
                symbolId: 'A',
              },
            },
            {
              symbol: 'S',
              position: {
                reelType: KumuReelType.StandardReel,
                reelIndex: 1,
                symbolIndex: 0,
                symbolId: 'A',
              },
            },
            {
              symbol: '2',
              position: {
                reelType: KumuReelType.StandardReel,
                reelIndex: 1,
                symbolIndex: 1,
                symbolId: 'Q',
              },
            },
            {
              symbol: 'A',
              position: {
                reelType: KumuReelType.StandardReel,
                reelIndex: 1,
                symbolIndex: 2,
                symbolId: 'K',
              },
            },
            {
              symbol: 'A',
              position: {
                reelType: KumuReelType.StandardReel,
                reelIndex: 2,
                symbolIndex: 0,
                symbolId: 'K',
              },
            },
            {
              symbol: 'S',
              position: {
                reelType: KumuReelType.StandardReel,
                reelIndex: 2,
                symbolIndex: 1,
                symbolId: 'Q',
              },
            },
            {
              symbol: '2',
              position: {
                reelType: KumuReelType.StandardReel,
                reelIndex: 2,
                symbolIndex: 2,
                symbolId: 'A',
              },
            },
            {
              symbol: 'CH5',
              position: {
                reelType: KumuReelType.BoosterBeltReel,
                reelIndex: 0,
                symbolIndex: 0,
                symbolId: 'CH5',
              },
            },
            {
              symbol: 'BL',
              position: {
                reelType: KumuReelType.BoosterBeltReel,
                reelIndex: 0,
                symbolIndex: 1,
                symbolId: 'RA',
              },
            },
            {
              symbol: 'BH',
              position: {
                reelType: KumuReelType.BoosterBeltReel,
                reelIndex: 0,
                symbolIndex: 2,
                symbolId: 'BH',
              },
            },
            {
              symbol: 'CH25',
              position: {
                reelType: KumuReelType.BoosterBeltReel,
                reelIndex: 0,
                symbolIndex: 3,
                symbolId: 'CH10',
              },
            },
            {
              symbol: 'BL',
              position: {
                reelType: KumuReelType.BoosterBeltReel,
                reelIndex: 0,
                symbolIndex: 4,
                symbolId: 'BL',
              },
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
          ],
          features: {
            globalMultiplier: {
              previous: 1,
              delta: 16,
              current: 17,
            },
            removedSymbols: ['A'],
            activations: [
              {
                symbol: 'BH',
                position: beltPosition(2, 'BH'),
                mode: 'allVisible',
                effects: [],
              },
              {
                symbol: 'CH5',
                position: beltPosition(0, 'CH5'),
                mode: 'allVisible',
                effects: [{ kind: 'multiplierDelta', amount: 5 }],
              },
              {
                symbol: 'RA',
                position: beltPosition(1, 'RA'),
                mode: 'allVisible',
                effects: [{ kind: 'symbolRemoval', symbol: 'A' }],
              },
              {
                symbol: 'CH10',
                position: beltPosition(3, 'CH10'),
                mode: 'allVisible',
                effects: [{ kind: 'multiplierDelta', amount: 10 }],
              },
              {
                symbol: 'BL',
                position: beltPosition(4, 'BL'),
                mode: 'allVisible',
                effects: [],
              },
            ],
          },
          cascade: {
            clearMode: 'allVisible',
            positions: allStandardWindowCells(),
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
              symbols: ['K', 'Q', '5'],
            },
            {
              reelType: KumuReelType.StandardReel,
              reelIndex: 1,
              reelSet: 'default',
              stopIndex: 1,
              symbols: ['5', 'Q', 'K'],
            },
            {
              reelType: KumuReelType.StandardReel,
              reelIndex: 2,
              reelSet: 'default',
              stopIndex: 2,
              symbols: ['K', 'Q', '5'],
            },
          ],
          removes: [
            {
              symbol: '2',
              position: {
                reelType: KumuReelType.StandardReel,
                reelIndex: 0,
                symbolIndex: 0,
                symbolId: 'K',
              },
            },
            {
              symbol: 'Q',
              position: {
                reelType: KumuReelType.StandardReel,
                reelIndex: 0,
                symbolIndex: 1,
                symbolId: 'Q',
              },
            },
            {
              symbol: '5',
              position: {
                reelType: KumuReelType.StandardReel,
                reelIndex: 0,
                symbolIndex: 2,
                symbolId: '5',
              },
            },
            {
              symbol: 'S',
              position: {
                reelType: KumuReelType.StandardReel,
                reelIndex: 1,
                symbolIndex: 0,
                symbolId: '5',
              },
            },
            {
              symbol: '2',
              position: {
                reelType: KumuReelType.StandardReel,
                reelIndex: 1,
                symbolIndex: 1,
                symbolId: 'Q',
              },
            },
            {
              symbol: 'A',
              position: {
                reelType: KumuReelType.StandardReel,
                reelIndex: 1,
                symbolIndex: 2,
                symbolId: 'K',
              },
            },
            {
              symbol: 'A',
              position: {
                reelType: KumuReelType.StandardReel,
                reelIndex: 2,
                symbolIndex: 0,
                symbolId: 'K',
              },
            },
            {
              symbol: 'S',
              position: {
                reelType: KumuReelType.StandardReel,
                reelIndex: 2,
                symbolIndex: 1,
                symbolId: 'Q',
              },
            },
            {
              symbol: '2',
              position: {
                reelType: KumuReelType.StandardReel,
                reelIndex: 2,
                symbolIndex: 2,
                symbolId: '5',
              },
            },
          ],
          wins: [
            {
              ...queenMiddleLine,
              payout: {
                multiplier: 1,
                rawPay: 20,
                amount: 340,
                groupCount: 1,
              },
            },
          ],
          features: {
            globalMultiplier: {
              previous: 17,
              delta: 1,
              current: 18,
            },
            removedSymbols: ['A'],
            activations: [stationActivation('BL')],
          },
          cascade: {
            clearMode: 'allVisible',
            positions: allStandardWindowCells(),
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
              symbols: ['2', '5', '4'],
            },
            {
              reelType: KumuReelType.StandardReel,
              reelIndex: 1,
              reelSet: 'default',
              stopIndex: 1,
              symbols: ['4', 'K', '2'],
            },
            {
              reelType: KumuReelType.StandardReel,
              reelIndex: 2,
              reelSet: 'default',
              stopIndex: 2,
              symbols: ['2', '5', '4'],
            },
          ],
          wins: [],
          features: {
            globalMultiplier: {
              previous: 18,
              delta: 0,
              current: 18,
            },
            removedSymbols: ['A'],
            activations: [],
          },
          freeSpins: { ...noFreeSpins },
        },
      ],
    },
  },
};
