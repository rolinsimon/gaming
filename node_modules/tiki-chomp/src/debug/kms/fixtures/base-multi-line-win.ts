import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuAction } from '@kumu/services/comms/schema/request/kumu-action-data';
import { KumuWinDirection } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';

import {
  allStandardWindowCells,
  IKmsFixtureMockDefinition,
  noFreeSpins,
  stationActivation,
} from '../kms-fixture';

/**
 * Two paying lines: middle (0) and diagonal (3). Trail delta is 2.
 * CHOMP-all; drop 2 is a full new 3×3.
 *
 * Drop 1
 *   Belt  BL BL BL BL BL
 *   Grid  Q K K
 *         Q Q Q    line 0
 *         A A Q    line 3
 *
 * Drop 2
 *   Belt  BL BL BL BL BL
 *   Grid  2 4 2
 *         5 K 5
 *         4 A 4
 */
export const baseMultiLineWin: IKmsFixtureMockDefinition = {
  id: 'base-multi-line-win',
  label: 'Base - Multi Line Win',
  tags: ['base', 'lines', 'win', 'trail'],
  actions: [KumuAction.wager],
  message: 'Base Queen middle + diagonal, trail +2',
  response: {
    wager: {
      financial: {
        totalBet: 1,
        totalWin: 40,
        balance: { start: 500000, end: 499940 },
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
              symbols: ['Q', 'Q', 'A'],
            },
            {
              reelType: KumuReelType.StandardReel,
              reelIndex: 1,
              reelSet: 'default',
              stopIndex: 1,
              symbols: ['K', 'Q', 'A'],
            },
            {
              reelType: KumuReelType.StandardReel,
              reelIndex: 2,
              reelSet: 'default',
              stopIndex: 2,
              symbols: ['K', 'Q', 'Q'],
            },
          ],
          wins: [
            {
              type: 'lines',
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
              payout: {
                multiplier: 1,
                rawPay: 20,
                amount: 20,
                groupCount: 1,
              },
            },
            {
              type: 'lines',
              direction: KumuWinDirection.LEFT_TO_RIGHT,
              symbol: 'Q',
              lineIndex: 3,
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
                  symbolIndex: 1,
                  symbolId: 'Q',
                },
                {
                  reelType: KumuReelType.StandardReel,
                  reelIndex: 2,
                  symbolIndex: 2,
                  symbolId: 'Q',
                },
              ],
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
              delta: 2,
              current: 3,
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
              previous: 3,
              delta: 0,
              current: 3,
            },
            activations: [],
          },
          freeSpins: { ...noFreeSpins },
        },
      ],
    },
  },
};
