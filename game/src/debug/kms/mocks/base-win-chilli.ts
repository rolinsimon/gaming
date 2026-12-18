export const kmsMockResponse = {
  id: 'base-win-chilli',
  label: 'Plain - Win Chilli',
  tags: ['base', 'cluster', 'win', 'state-route'],
  actions: ['wager'],
  raw: {
    kind: 'wager',
    status: 'ok',
    message: 'Plain win Chilli',
    action: 'wager',
    wager: {
      financial: {
        totalBet: 1,
        totalWin: 6.1,
        balance: {
          start: 500000,
          end: 499900,
        },
      },
      spin: [
        {
          reels: [
            {
              reelType: 'BoosterBeltReel',
              reelIndex: 0,
              reelSet: 'default',
              stopIndex: 75,
              symbols: ['GA', 'RQ', 'CH10', 'BH', 'RK'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 0,
              reelSet: 'default',
              stopIndex: 86,
              symbols: ['1', 'Q', 'K'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 1,
              reelSet: 'default',
              stopIndex: 58,
              symbols: ['2', 'K', 'S'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 2,
              reelSet: 'default',
              stopIndex: 663,
              symbols: ['K', 'K', 'A'],
            },
          ],
          wins: [
            {
              type: 'KumuLinesWin',
              direction: 'LEFT_TO_RIGHT',
              symbol: 'K',
              positions: [
                {
                  reelType: 'StandardReel',
                  reelIndex: 2,
                  symbolIndex: 0,
                  symbolId: 'K',
                },
                {
                  reelType: 'StandardReel',
                  reelIndex: 1,
                  symbolIndex: 1,
                  symbolId: 'K',
                },
                {
                  reelType: 'StandardReel',
                  reelIndex: 0,
                  symbolIndex: 2,
                  symbolId: 'K',
                },
              ],
              ofAKind: 3,
              payout: {
                multiplier: 1,
                amount: 0.1,
                rawPay: 0.1,
                groupCount: 3,
              },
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
              symbol: 'K',
              position: {
                reelType: 'StandardReel',
                reelIndex: 0,
                symbolIndex: 2,
                symbolId: 'K',
              },
            },
            {
              symbol: '2',
              position: {
                reelType: 'StandardReel',
                reelIndex: 1,
                symbolIndex: 0,
                symbolId: '2',
              },
            },
            {
              symbol: 'K',
              position: {
                reelType: 'StandardReel',
                reelIndex: 1,
                symbolIndex: 1,
                symbolId: 'K',
              },
            },
            {
              symbol: 'S',
              position: {
                reelType: 'StandardReel',
                reelIndex: 1,
                symbolIndex: 2,
                symbolId: 'S',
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
              symbol: 'K',
              position: {
                reelType: 'StandardReel',
                reelIndex: 2,
                symbolIndex: 1,
                symbolId: 'K',
              },
            },
            {
              symbol: 'A',
              position: {
                reelType: 'StandardReel',
                reelIndex: 2,
                symbolIndex: 2,
                symbolId: 'A',
              },
            },
          ],
          freeSpins: {
            total: 0,
            played: 0,
            awarded: 0,
            remaining: 0,
          },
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
                effects: [
                  {
                    kind: 'multiplierDelta',
                    amount: 10,
                  },
                ],
              },
            ],
            globalMultiplier: {
              previous: 1,
              delta: 10,
              current: 11,
            },
            collectMeter: {
              symbol: 'S',
              position: [
                {
                  reelType: 'StandardReel',
                  reelIndex: 1,
                  symbolIndex: 2,
                  symbolId: 'S',
                },
              ],
              collected: 1,
              previous: 0,
              current: 1,
            },
          },
          type: 'KumuSpin',
        },
        {
          reels: [
            {
              reelType: 'BoosterBeltReel',
              reelIndex: 0,
              reelSet: 'default',
              stopIndex: 88,
              symbols: ['GA', 'GA', 'RQ', 'BH', 'RK'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 0,
              reelSet: 'default',
              stopIndex: 76,
              symbols: ['1', '4', '4'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 1,
              reelSet: 'default',
              stopIndex: 17,
              symbols: ['2', '2', '4'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 2,
              reelSet: 'default',
              stopIndex: 15,
              symbols: ['K', '4', '2'],
            },
          ],
          wins: [
            {
              type: 'KumuLinesWin',
              direction: 'LEFT_TO_RIGHT',
              symbol: '4',
              positions: [
                {
                  reelType: 'StandardReel',
                  reelIndex: 0,
                  symbolIndex: 1,
                  symbolId: '4',
                },
                {
                  reelType: 'StandardReel',
                  reelIndex: 2,
                  symbolIndex: 1,
                  symbolId: '4',
                },
                {
                  reelType: 'StandardReel',
                  reelIndex: 1,
                  symbolIndex: 2,
                  symbolId: '4',
                },
              ],
              ofAKind: 3,
              payout: {
                multiplier: 1,
                amount: 0.5,
                rawPay: 0.5,
                groupCount: 3,
              },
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
              symbol: '4',
              position: {
                reelType: 'StandardReel',
                reelIndex: 0,
                symbolIndex: 1,
                symbolId: '4',
              },
            },
            {
              symbol: '4',
              position: {
                reelType: 'StandardReel',
                reelIndex: 0,
                symbolIndex: 2,
                symbolId: '4',
              },
            },
            {
              symbol: '2',
              position: {
                reelType: 'StandardReel',
                reelIndex: 1,
                symbolIndex: 0,
                symbolId: '2',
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
              symbol: '4',
              position: {
                reelType: 'StandardReel',
                reelIndex: 2,
                symbolIndex: 1,
                symbolId: '4',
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
          freeSpins: {
            total: 0,
            played: 0,
            awarded: 0,
            remaining: 0,
          },
          features: {
            activations: [
              {
                symbol: 'RQ',
                position: {
                  reelType: 'BoosterBeltReel',
                  reelIndex: 0,
                  symbolIndex: 2,
                  symbolId: 'Q',
                },
                mode: 'station',
                effects: [
                  {
                    kind: 'symbolRemoval',
                    symbol: 'Q',
                  },
                ],
              },
            ],
            globalMultiplier: {
              previous: 12,
              delta: 1,
              current: 13,
            },
            removedSymbols: ['Q'],
            applyMultiplier: {
              totalWin: 5.5,
              totalWinSum: 6,
              multiplier: 12,
            },
          },
          type: 'KumuReSpin',
        },
        {
          reels: [
            {
              reelType: 'BoosterBeltReel',
              reelIndex: 0,
              reelSet: 'default',
              stopIndex: 44,
              symbols: ['CH5', 'GA', 'GA', 'BH', 'RK'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 0,
              reelSet: 'default',
              stopIndex: 38,
              symbols: ['1', '4', 'K'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 1,
              reelSet: 'default',
              stopIndex: 7,
              symbols: ['2', '5', 'A'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 2,
              reelSet: 'default',
              stopIndex: 487,
              symbols: ['2', 'K', 'A'],
            },
          ],
          wins: [],
          transforms: [],
          removes: [],
          freeSpins: {
            total: 0,
            played: 0,
            awarded: 0,
            remaining: 0,
          },
          features: {
            activations: [],
          },
          type: 'KumuReSpin',
        },
      ],
      spinIndex: 0,
    },
  },
};
