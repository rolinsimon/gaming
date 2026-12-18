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
 * Queen middle line (line 0). CHOMP-all; drop 2 is a full new 3×3.
 *
 * Drop 1
 *   Belt  BL BL BL BL BL
 *   Grid  K A K
 *         Q Q Q    line 0
 *         A K A
 *
 * Drop 2
 *   Belt  BL BL BL BL BL
 *   Grid  2 4 2
 *         5 A 5
 *         4 K 4
 */
export const baseLineWin: IKmsFixtureMockDefinition = {
  id: 'base-line-win',
  label: 'Base - Line Win',
  tags: ['base', 'lines', 'win', 'state-route'],
  actions: [KumuAction.wager],
  message: 'Base Queen middle line win',
  response: {
    wager: {
      financial: {
        totalBet: 1,
        totalWin: 20,
        balance: { start: 500000, end: 499920 },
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
          ],
          features: {
            globalMultiplier: {
              previous: 1,
              delta: 1,
              current: 2,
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
              symbols: ['4', 'A', 'K'],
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
              previous: 2,
              delta: 0,
              current: 2,
            },
            activations: [],
          },
          freeSpins: { ...noFreeSpins },
        },
      ],
    },
  },
};
