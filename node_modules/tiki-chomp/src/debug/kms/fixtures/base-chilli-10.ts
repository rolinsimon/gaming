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
 * Queen middle line, silver chilli in the station. Trail +1 line +10 chilli.
 * CHOMP-all. Drop 2 pays the 12× trail. Drop 3 is a dead refill.
 *
 * Drop 1
 *   Belt  BL BL CH10 BL BL    station CH10
 *   Grid  K A K
 *         Q Q Q    line 0
 *         A K A
 *
 * Drop 2  (trail 12×)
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
export const baseChilli10: IKmsFixtureMockDefinition = {
  id: 'base-chilli-10',
  label: 'Base - Chilli +10',
  tags: ['base', 'chilli', 'win', 'activation', 'trail'],
  actions: [KumuAction.wager],
  message: 'Base Queen middle line, station chilli +10, then 12x apply',
  response: {
    wager: {
      financial: {
        totalBet: 1,
        totalWin: 260,
        balance: { start: 500000, end: 500160 },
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
              symbols: ['BL', 'BL', 'CH10', 'BL', 'BL'],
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
                symbolId: 'CH10',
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
              delta: 11,
              current: 12,
            },
            activations: [
              {
                symbol: 'CH10',
                position: {
                  reelType: KumuReelType.BoosterBeltReel,
                  reelIndex: 0,
                  symbolIndex: 2,
                  symbolId: 'CH10',
                },
                mode: 'station',
                effects: [{ kind: 'multiplierDelta', amount: 10 }],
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
                amount: 240,
                groupCount: 1,
              },
            },
          ],
          features: {
            globalMultiplier: {
              previous: 12,
              delta: 1,
              current: 13,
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
              previous: 13,
              delta: 0,
              current: 13,
            },
            activations: [],
          },
          freeSpins: { ...noFreeSpins },
        },
      ],
    },
  },
};
