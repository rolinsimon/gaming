import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuAction } from '@kumu/services/comms/schema/request/kumu-action-data';
import { KumuWinDirection } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';

import {
  allStandardWindowCells,
  IKmsFixtureMockDefinition,
  noFreeSpins,
} from '../kms-fixture';

/**
 * Queen middle line, Ace-remove in the station. Ace is banned on drop 2.
 * CHOMP-all; drop 2 is a full new 3×3 with no Aces.
 *
 * Drop 1
 *   Belt  BL BL RA BL BL    station RA
 *   Grid  K 5 K
 *         Q Q Q    line 0
 *         5 K 5
 *
 * Drop 2
 *   Belt  BL BL BL BL BL
 *   Grid  2 2 2
 *         K 5 K
 *         5 K 5
 */
export const baseRoyalRemoveAce: IKmsFixtureMockDefinition = {
  id: 'base-royal-remove-ace',
  label: 'Base - Royal Remove Ace',
  tags: ['base', 'royal-remove', 'win', 'activation'],
  actions: [KumuAction.wager],
  message: 'Base Queen middle line, station remove Ace',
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
              symbols: ['BL', 'BL', 'RA', 'BL', 'BL'],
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
              symbols: ['2', 'K', '5'],
            },
            {
              reelType: KumuReelType.StandardReel,
              reelIndex: 1,
              reelSet: 'default',
              stopIndex: 1,
              symbols: ['2', '5', 'K'],
            },
            {
              reelType: KumuReelType.StandardReel,
              reelIndex: 2,
              reelSet: 'default',
              stopIndex: 2,
              symbols: ['2', 'K', '5'],
            },
          ],
          wins: [],
          features: {
            globalMultiplier: {
              previous: 2,
              delta: 0,
              current: 2,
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
