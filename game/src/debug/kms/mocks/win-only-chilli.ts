export const kmsMockResponse = {
  id: 'Win-OnlyChilli',
  label: 'Win-OnlyChilli',
  tags: ['station_CH10'],
  actions: ['wager'],
  raw: {
    status: 'ok',
    message: 'Win-OnlyChilli',
    wager: {
      financial: {
        totalBet: 1,
        totalWin: 1,
        balance: { start: 500000, end: 499900 },
      },
      spin: [
        {
          reels: [
            {
              reelType: 'BoosterBeltReel',
              reelIndex: 0,
              reelSet: 'default',
              stopIndex: 61,
              symbols: ['CH25', 'RA', 'CH10', 'BL', 'MW'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 0,
              reelSet: 'default',
              stopIndex: 56,
              symbols: ['1', 'Q', '2'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 1,
              reelSet: 'default',
              stopIndex: 26,
              symbols: ['Q', '2', '4'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 2,
              reelSet: 'default',
              stopIndex: 641,
              symbols: ['K', '2', '2'],
            },
          ],
          wins: [
            {
              type: 'KumuLinesWin',
              direction: 'LEFT_TO_RIGHT',
              symbol: '2',
              positions: [
                {
                  reelType: 'StandardReel',
                  reelIndex: 1,
                  symbolIndex: 1,
                  symbolId: '2',
                },
                {
                  reelType: 'StandardReel',
                  reelIndex: 0,
                  symbolIndex: 2,
                  symbolId: '2',
                },
                {
                  reelType: 'StandardReel',
                  reelIndex: 2,
                  symbolIndex: 2,
                  symbolId: '2',
                },
              ],
              ofAKind: 3,
              payout: { multiplier: 1, amount: 1, rawPay: 1, groupCount: 3 },
            },
          ],
          transforms: [],
          removes: [
            {
              symbol: '1',
              position: {
                reelType: 'StandardReel',
                reelIndex: 0,
                symbolIndex: 0,
                symbolId: '1',
              },
            },
            {
              symbol: 'Q',
              position: {
                reelType: 'StandardReel',
                reelIndex: 0,
                symbolIndex: 1,
                symbolId: 'Q',
              },
            },
            {
              symbol: '2',
              position: {
                reelType: 'StandardReel',
                reelIndex: 0,
                symbolIndex: 2,
                symbolId: '2',
              },
            },
            {
              symbol: 'Q',
              position: {
                reelType: 'StandardReel',
                reelIndex: 1,
                symbolIndex: 0,
                symbolId: 'Q',
              },
            },
            {
              symbol: '2',
              position: {
                reelType: 'StandardReel',
                reelIndex: 1,
                symbolIndex: 1,
                symbolId: '2',
              },
            },
            {
              symbol: '4',
              position: {
                reelType: 'StandardReel',
                reelIndex: 1,
                symbolIndex: 2,
                symbolId: '4',
              },
            },
            {
              symbol: 'K',
              position: {
                reelType: 'StandardReel',
                reelIndex: 2,
                symbolIndex: 0,
                symbolId: 'K',
              },
            },
            {
              symbol: '2',
              position: {
                reelType: 'StandardReel',
                reelIndex: 2,
                symbolIndex: 1,
                symbolId: '2',
              },
            },
            {
              symbol: '2',
              position: {
                reelType: 'StandardReel',
                reelIndex: 2,
                symbolIndex: 2,
                symbolId: '2',
              },
            },
          ],
          freeSpins: { total: 0, played: 0, awarded: 0, remaining: 0 },
          features: {
            activations: [
              {
                symbol: 'CH10',
                position: {
                  reelType: 'BoosterBeltReel',
                  reelIndex: 0,
                  symbolIndex: 2,
                  symbolId: 'CH10',
                },
                mode: 'station',
                effects: [{ kind: 'multiplierDelta', amount: 10 }],
              },
            ],
            globalMultiplier: { previous: 1, delta: 10, current: 11 },
          },
          type: 'KumuSpin',
        },
        {
          reels: [
            {
              reelType: 'BoosterBeltReel',
              reelIndex: 0,
              reelSet: 'default',
              stopIndex: 96,
              symbols: ['CH5', 'CH25', 'RA', 'BL', 'MW'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 0,
              reelSet: 'default',
              stopIndex: 36,
              symbols: ['5', '1', 'K'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 1,
              reelSet: 'default',
              stopIndex: 111,
              symbols: ['Q', 'K', '2'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 2,
              reelSet: 'default',
              stopIndex: 375,
              symbols: ['4', '4', '4'],
            },
          ],
          wins: [],
          transforms: [],
          removes: [],
          freeSpins: { total: 0, played: 0, awarded: 0, remaining: 0 },
          features: { activations: [] },
          type: 'KumuReSpin',
        },
      ],
      spinIndex: 0,
    },
    kind: 'wager',
    action: 'wager',
  },
};
