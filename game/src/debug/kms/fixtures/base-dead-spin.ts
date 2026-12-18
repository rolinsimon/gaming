import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuAction } from '@kumu/services/comms/schema/request/kumu-action-data';

import { IKmsFixtureMockDefinition, noFreeSpins } from '../kms-fixture';

/**
 * No line, no cascade, belt does not fire.
 *
 *   Belt  BL BL BL BL BL
 *   Grid  K A Q
 *         A K A
 *         Q 5 K
 */
export const baseDeadSpin: IKmsFixtureMockDefinition = {
  id: 'base-dead-spin',
  label: 'Base - Dead Spin',
  tags: ['base', 'dead', 'no-win', 'state-route'],
  actions: [KumuAction.wager],
  message: 'Dead spin, no line win, belt does not fire',
  response: {
    wager: {
      financial: {
        totalBet: 1,
        totalWin: 0,
        balance: { start: 500000, end: 499900 },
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
              symbols: ['K', 'A', 'Q'],
            },
            {
              reelType: KumuReelType.StandardReel,
              reelIndex: 1,
              reelSet: 'default',
              stopIndex: 1,
              symbols: ['A', 'K', '5'],
            },
            {
              reelType: KumuReelType.StandardReel,
              reelIndex: 2,
              reelSet: 'default',
              stopIndex: 2,
              symbols: ['Q', 'A', 'K'],
            },
          ],
          wins: [],
          features: {
            globalMultiplier: {
              previous: 1,
              delta: 0,
              current: 1,
            },
            activations: [],
          },
          freeSpins: { ...noFreeSpins },
        },
      ],
    },
  },
};
