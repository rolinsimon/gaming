import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuAction } from '@kumu/services/comms/schema/request/kumu-action-data';
import { KumuWinDirection } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';

import {
  allStandardWindowCells,
  IKmsFixtureMockDefinition,
  maxWinWheelPrizes,
  noFreeSpins,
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

const wheel5000 = {
  sectorCount: 10,
  resultIndex: 0,
  prizeMultiplier: 5000,
  prizes: maxWinWheelPrizes,
};

/**
 * Queen middle line, MW in station. 5000× stops the wager.
 *
 * Drop 1
 *   Belt  BL BL MW BL BL    station MW
 *   Grid  K A K
 *         Q Q Q    line 0 + wheel 5000× + maxWin
 *         A K A
 */
export const baseMaxWinWheelCap: IKmsFixtureMockDefinition = {
  id: 'base-max-win-wheel-cap',
  label: 'Base - Max Win Wheel 5000x',
  tags: ['base', 'wheel', 'win', 'activation', 'max-win'],
  actions: [KumuAction.wager],
  message: 'Base Queen middle, station MW, 5000x cap stop',
  response: {
    wager: {
      financial: {
        totalBet: 1,
        totalWin: 5000,
        balance: { start: 500000, end: 504999 },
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
              symbols: ['BL', 'BL', 'MW', 'BL', 'BL'],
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
              ...queenMiddleLine,
              payout: {
                multiplier: 1,
                rawPay: 20,
                amount: 20,
                groupCount: 1,
              },
            },
            {
              type: 'wheel',
              direction: KumuWinDirection.NONE,
              symbol: 'MW',
              ofAKind: 1,
              positions: [],
              wheel: wheel5000,
              payout: {
                multiplier: 1,
                rawPay: 5000,
                amount: 5000,
                groupCount: 1,
              },
            },
            {
              type: 'maxWin',
              direction: KumuWinDirection.NONE,
              symbol: 'MW',
              ofAKind: 1,
              positions: [],
              payout: {
                multiplier: 1,
                rawPay: 5000,
                amount: 5000,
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
            activations: [
              {
                symbol: 'MW',
                position: {
                  reelType: KumuReelType.BoosterBeltReel,
                  reelIndex: 0,
                  symbolIndex: 2,
                  symbolId: 'MW',
                },
                mode: 'station',
                effects: [{ kind: 'wheel' }],
              },
            ],
          },
          cascade: {
            clearMode: 'allVisible',
            positions: allStandardWindowCells(),
          },
          freeSpins: { ...noFreeSpins },
        },
      ],
    },
  },
};
