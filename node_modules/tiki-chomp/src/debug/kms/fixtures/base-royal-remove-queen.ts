import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuAction } from '@kumu/services/comms/schema/request/kumu-action-data';
import { KumuWinDirection } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';

import {
  allStandardWindowCells,
  IKmsFixtureMockDefinition,
  noFreeSpins,
} from '../kms-fixture';

/**
 * Queen middle line, Queen-remove in the station. Queen is banned on drop 2.
 * CHOMP-all; drop 2 is a full new 3×3 with no Queens.
 *
 * Drop 1
 *   Belt  BL BL RQ BL BL    station RQ
 *   Grid  K A K
 *         Q Q Q    line 0
 *         A K A
 *
 * Drop 2
 *   Belt  BL BL BL BL BL
 *   Grid  5 5 5
 *         K A K
 *         A K A
 */
export const baseRoyalRemoveQueen: IKmsFixtureMockDefinition = {
  id: 'base-royal-remove-queen',
  label: 'Base - Royal Remove Queen',
  tags: ['base', 'royal-remove', 'win', 'activation'],
  actions: [KumuAction.wager],
  message: 'Base Queen middle line, station remove Queen',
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
              symbols: ['BL', 'BL', 'RQ', 'BL', 'BL'],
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
            {
              type: 'symbolRemoval',
              symbol: 'Q',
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
              delta: 1,
              current: 2,
            },
            removedSymbols: ['Q'],
            activations: [
              {
                symbol: 'RQ',
                position: {
                  reelType: KumuReelType.BoosterBeltReel,
                  reelIndex: 0,
                  symbolIndex: 2,
                  symbolId: 'RQ',
                },
                mode: 'station',
                effects: [{ kind: 'symbolRemoval', symbol: 'Q' }],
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
              symbols: ['5', 'K', 'A'],
            },
            {
              reelType: KumuReelType.StandardReel,
              reelIndex: 1,
              reelSet: 'default',
              stopIndex: 1,
              symbols: ['5', 'A', 'K'],
            },
            {
              reelType: KumuReelType.StandardReel,
              reelIndex: 2,
              reelSet: 'default',
              stopIndex: 2,
              symbols: ['5', 'K', 'A'],
            },
          ],
          wins: [],
          features: {
            globalMultiplier: {
              previous: 2,
              delta: 0,
              current: 2,
            },
            removedSymbols: ['Q'],
            activations: [],
          },
          freeSpins: { ...noFreeSpins },
        },
      ],
    },
  },
};
