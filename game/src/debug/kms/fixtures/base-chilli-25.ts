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

/**
 * Queen middle line, gold chilli in the station. Trail +1 line +25 chilli.
 * CHOMP-all. Drop 2 pays the 27× trail. Drop 3 is a dead refill.
 *
 * Drop 1
 *   Belt  BL BL CH25 BL BL    station CH25
 *   Grid  K A K
 *         Q Q Q    line 0
 *         A K A
 *
 * Drop 2  (trail 27×)
 *   Belt  BL BL BL BL BL
 *   Grid  K Q K
 *         Q Q Q    line 0
 *         A 5 A
 *
 * Drop 3
 *   Belt  BL BL BL BL BL
 *   Grid  2 4 2
 *         5 K 5
 *         4 A 4
 */
export const baseChilli25: IKmsFixtureMockDefinition = {
  id: 'base-chilli-25',
  label: 'Base - Chilli +25',
  tags: ['base', 'chilli', 'win', 'activation', 'trail'],
  actions: [KumuAction.wager],
  message: 'Base Queen middle line, station chilli +25, then 27x apply',
  response: {
    wager: {
      financial: {
        totalBet: 1,
        totalWin: 560,
        balance: { start: 500000, end: 500460 },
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
              symbols: ['BL', 'BL', 'CH25', 'BL', 'BL'],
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
              symbol: 'BL',
              position: {
                reelType: KumuReelType.BoosterBeltReel,
                reelIndex: 0,
                symbolIndex: 2,
                symbolId: 'CH25',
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
          ],
          features: {
            globalMultiplier: {
              previous: 1,
              delta: 26,
              current: 27,
            },
            activations: [
              {
                symbol: 'CH25',
                position: {
                  reelType: KumuReelType.BoosterBeltReel,
                  reelIndex: 0,
                  symbolIndex: 2,
                  symbolId: 'CH25',
                },
                mode: 'station',
                effects: [{ kind: 'multiplierDelta', amount: 25 }],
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
              symbols: ['K', 'Q', 'A'],
            },
            {
              reelType: KumuReelType.StandardReel,
              reelIndex: 1,
              reelSet: 'default',
              stopIndex: 1,
              symbols: ['Q', 'Q', '5'],
            },
            {
              reelType: KumuReelType.StandardReel,
              reelIndex: 2,
              reelSet: 'default',
              stopIndex: 2,
              symbols: ['K', 'Q', 'A'],
            },
          ],
          wins: [
            {
              ...queenMiddleLine,
              payout: {
                multiplier: 1,
                rawPay: 20,
                amount: 540,
                groupCount: 1,
              },
            },
          ],
          features: {
            globalMultiplier: {
              previous: 27,
              delta: 1,
              current: 28,
            },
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
              symbols: ['4', 'K', 'A'],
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
              previous: 28,
              delta: 0,
              current: 28,
            },
            activations: [],
          },
          freeSpins: { ...noFreeSpins },
        },
      ],
    },
  },
};
