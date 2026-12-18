export const kmsMockResponse = {
  id: 'fs-gamble-collected',
  label: 'FS - Cluster Win',
  tags: ['base', 'cluster', 'win', 'state-route'],
  actions: ['wager'],
  raw: {
    kind: 'wager',
    status: 'ok',
    message: 'FS - Cluster Win',
    action: 'wager',
    gamble: {
      request: {
        choice: 'double_or_nothing',
        amountFrom: 43.8,
      },
    },
    wager: {
      financial: {
        totalBet: 1,
        totalWin: 0.5,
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
              stopIndex: 111,
              symbols: ['MW', 'CH10', 'RQ', 'GA', 'MW'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 0,
              reelSet: 'default',
              stopIndex: 57,
              symbols: ['4', 'S', '1'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 1,
              reelSet: 'default',
              stopIndex: 121,
              symbols: ['S', '4', '5'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 2,
              reelSet: 'default',
              stopIndex: 988,
              symbols: ['S', '5', '4'],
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
                  symbolIndex: 0,
                  symbolId: '4',
                },
                {
                  reelType: 'StandardReel',
                  reelIndex: 1,
                  symbolIndex: 1,
                  symbolId: '4',
                },
                {
                  reelType: 'StandardReel',
                  reelIndex: 2,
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
              symbol: '4',
              position: {
                reelType: 'StandardReel',
                reelIndex: 0,
                symbolIndex: 0,
                symbolId: '4',
              },
            },
            {
              symbol: 'S',
              position: {
                reelType: 'StandardReel',
                reelIndex: 0,
                symbolIndex: 1,
                symbolId: 'S',
              },
            },
            {
              symbol: '1',
              position: {
                reelType: 'StandardReel',
                reelIndex: 0,
                symbolIndex: 2,
                symbolId: '1',
              },
            },
            {
              symbol: 'S',
              position: {
                reelType: 'StandardReel',
                reelIndex: 1,
                symbolIndex: 0,
                symbolId: 'S',
              },
            },
            {
              symbol: '4',
              position: {
                reelType: 'StandardReel',
                reelIndex: 1,
                symbolIndex: 1,
                symbolId: '4',
              },
            },
            {
              symbol: '5',
              position: {
                reelType: 'StandardReel',
                reelIndex: 1,
                symbolIndex: 2,
                symbolId: '5',
              },
            },
            {
              symbol: 'S',
              position: {
                reelType: 'StandardReel',
                reelIndex: 2,
                symbolIndex: 0,
                symbolId: 'S',
              },
            },
            {
              symbol: '5',
              position: {
                reelType: 'StandardReel',
                reelIndex: 2,
                symbolIndex: 1,
                symbolId: '5',
              },
            },
            {
              symbol: '4',
              position: {
                reelType: 'StandardReel',
                reelIndex: 2,
                symbolIndex: 2,
                symbolId: '4',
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
              previous: 1,
              delta: 1,
              current: 2,
            },
            collectMeter: {
              symbol: 'S',
              position: [
                {
                  reelType: 'StandardReel',
                  reelIndex: 1,
                  symbolIndex: 0,
                  symbolId: 'S',
                },
                {
                  reelType: 'StandardReel',
                  reelIndex: 2,
                  symbolIndex: 0,
                  symbolId: 'S',
                },
                {
                  reelType: 'StandardReel',
                  reelIndex: 0,
                  symbolIndex: 1,
                  symbolId: 'S',
                },
              ],
              collected: 3,
              previous: 0,
              current: 3,
            },
            removedSymbols: ['Q'],
          },
        },
        {
          reels: [
            {
              reelType: 'BoosterBeltReel',
              reelIndex: 0,
              reelSet: 'default',
              stopIndex: 43,
              symbols: ['CH10', 'MW', 'CH10', 'GA', 'MW'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 0,
              reelSet: 'default',
              stopIndex: 50,
              symbols: ['K', '1', '4'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 1,
              reelSet: 'default',
              stopIndex: 20,
              symbols: ['1', '1', '1'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 2,
              reelSet: 'default',
              stopIndex: 510,
              symbols: ['K', 'A', '4'],
            },
          ],
          wins: [
            {
              type: 'KumuLinesWin',
              direction: 'LEFT_TO_RIGHT',
              symbol: 'S',
              positions: [],
              ofAKind: 3,
              payout: {
                multiplier: 1,
                amount: 0,
                rawPay: 0,
                groupCount: 3,
              },
            },
            {
              type: 'KumuFreeSpinWin',
              bonusGameId: 'fs',
              bonusGameName: 'Big ‘UM Eat',
              freeSpinsAwarded: 9,
            },
          ],
          transforms: [],
          removes: [
            {
              symbol: 'K',
              position: {
                reelType: 'StandardReel',
                reelIndex: 0,
                symbolIndex: 0,
                symbolId: 'K',
              },
            },
            {
              symbol: '1',
              position: {
                reelType: 'StandardReel',
                reelIndex: 0,
                symbolIndex: 1,
                symbolId: '1',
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
              symbol: '1',
              position: {
                reelType: 'StandardReel',
                reelIndex: 1,
                symbolIndex: 0,
                symbolId: '1',
              },
            },
            {
              symbol: '1',
              position: {
                reelType: 'StandardReel',
                reelIndex: 1,
                symbolIndex: 1,
                symbolId: '1',
              },
            },
            {
              symbol: '1',
              position: {
                reelType: 'StandardReel',
                reelIndex: 1,
                symbolIndex: 2,
                symbolId: '1',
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
              symbol: 'A',
              position: {
                reelType: 'StandardReel',
                reelIndex: 2,
                symbolIndex: 1,
                symbolId: 'A',
              },
            },
            {
              symbol: '4',
              position: {
                reelType: 'StandardReel',
                reelIndex: 2,
                symbolIndex: 2,
                symbolId: '4',
              },
            },
          ],
          freeSpins: {
            total: 9,
            played: 0,
            awarded: 9,
            remaining: 9,
          },
          features: {
            activations: [],
            collectMeter: {
              symbol: 'S',
              collected: 0,
              previous: 0,
            },
          },
        },
        {
          reels: [
            {
              reelType: 'BoosterBeltReel',
              reelIndex: 0,
              reelSet: 'fs',
              stopIndex: 7,
              symbols: ['RK', 'MW', 'CH25', 'CH5', 'CH5'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 0,
              reelSet: 'fs',
              stopIndex: 107,
              symbols: ['5', '5', '2'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 1,
              reelSet: 'fs',
              stopIndex: 66,
              symbols: ['5', '2', '2'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 2,
              reelSet: 'fs',
              stopIndex: 524,
              symbols: ['2', '1', '4'],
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
                  reelIndex: 2,
                  symbolIndex: 0,
                  symbolId: '2',
                },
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
              ],
              ofAKind: 3,
              payout: {
                multiplier: 1,
                amount: 1,
                rawPay: 1,
                groupCount: 3,
              },
            },
          ],
          transforms: [],
          removes: [
            {
              symbol: '5',
              position: {
                reelType: 'StandardReel',
                reelIndex: 0,
                symbolIndex: 0,
                symbolId: '5',
              },
            },
            {
              symbol: '5',
              position: {
                reelType: 'StandardReel',
                reelIndex: 0,
                symbolIndex: 1,
                symbolId: '5',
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
              symbol: '5',
              position: {
                reelType: 'StandardReel',
                reelIndex: 1,
                symbolIndex: 0,
                symbolId: '5',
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
              symbol: '2',
              position: {
                reelType: 'StandardReel',
                reelIndex: 1,
                symbolIndex: 2,
                symbolId: '2',
              },
            },
            {
              symbol: '2',
              position: {
                reelType: 'StandardReel',
                reelIndex: 2,
                symbolIndex: 0,
                symbolId: '2',
              },
            },
            {
              symbol: '1',
              position: {
                reelType: 'StandardReel',
                reelIndex: 2,
                symbolIndex: 1,
                symbolId: '1',
              },
            },
            {
              symbol: '4',
              position: {
                reelType: 'StandardReel',
                reelIndex: 2,
                symbolIndex: 2,
                symbolId: '4',
              },
            },
          ],
          freeSpins: {
            total: 9,
            played: 1,
            awarded: 0,
            remaining: 8,
          },
          features: {
            activations: [
              {
                symbol: 'CH25',
                position: {
                  reelType: 'BoosterBeltReel',
                  reelIndex: 0,
                  symbolIndex: 2,
                  symbolId: 'CH25',
                },
                mode: 'station',
                effects: [
                  {
                    kind: 'multiplierDelta',
                    amount: 25,
                  },
                ],
              },
            ],
            globalMultiplier: {
              previous: 2,
              delta: 25,
              current: 27,
            },
            applyMultiplier: {
              totalWin: 1,
              totalWinSum: 2,
              multiplier: 2,
            },
          },
        },
        {
          reels: [
            {
              reelType: 'BoosterBeltReel',
              reelIndex: 0,
              reelSet: 'fs',
              stopIndex: 79,
              symbols: ['GA', 'RK', 'MW', 'CH5', 'CH5'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 0,
              reelSet: 'fs',
              stopIndex: 45,
              symbols: ['1', '4', 'K'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 1,
              reelSet: 'fs',
              stopIndex: 27,
              symbols: ['2', 'K', 'K'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 2,
              reelSet: 'fs',
              stopIndex: 265,
              symbols: ['2', '2', 'A'],
            },
          ],
          wins: [],
          transforms: [],
          removes: [],
          freeSpins: {
            total: 9,
            played: 1,
            awarded: 0,
            remaining: 8,
          },
          features: {
            activations: [],
          },
        },
        {
          reels: [
            {
              reelType: 'BoosterBeltReel',
              reelIndex: 0,
              reelSet: 'fs',
              stopIndex: 120,
              symbols: ['MW', 'GA', 'BL', 'RK', 'CH25'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 0,
              reelSet: 'fs',
              stopIndex: 123,
              symbols: ['4', 'A', '1'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 1,
              reelSet: 'fs',
              stopIndex: 95,
              symbols: ['5', '1', 'K'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 2,
              reelSet: 'fs',
              stopIndex: 951,
              symbols: ['K', '4', 'A'],
            },
          ],
          wins: [],
          transforms: [],
          removes: [],
          freeSpins: {
            total: 9,
            played: 2,
            awarded: 0,
            remaining: 7,
          },
          features: {
            activations: [],
          },
        },
        {
          reels: [
            {
              reelType: 'BoosterBeltReel',
              reelIndex: 0,
              reelSet: 'fs',
              stopIndex: 89,
              symbols: ['MW', 'MW', 'CH10', 'CH5', 'RA'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 0,
              reelSet: 'fs',
              stopIndex: 67,
              symbols: ['A', 'A', '4'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 1,
              reelSet: 'fs',
              stopIndex: 13,
              symbols: ['5', 'K', 'A'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 2,
              reelSet: 'fs',
              stopIndex: 757,
              symbols: ['A', 'A', 'A'],
            },
          ],
          wins: [
            {
              type: 'KumuLinesWin',
              direction: 'LEFT_TO_RIGHT',
              symbol: 'A',
              positions: [
                {
                  reelType: 'StandardReel',
                  reelIndex: 0,
                  symbolIndex: 1,
                  symbolId: 'A',
                },
                {
                  reelType: 'StandardReel',
                  reelIndex: 2,
                  symbolIndex: 1,
                  symbolId: 'A',
                },
                {
                  reelType: 'StandardReel',
                  reelIndex: 1,
                  symbolIndex: 2,
                  symbolId: 'A',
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
              symbol: 'A',
              position: {
                reelType: 'StandardReel',
                reelIndex: 0,
                symbolIndex: 0,
                symbolId: 'A',
              },
            },
            {
              symbol: 'A',
              position: {
                reelType: 'StandardReel',
                reelIndex: 0,
                symbolIndex: 1,
                symbolId: 'A',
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
              symbol: '5',
              position: {
                reelType: 'StandardReel',
                reelIndex: 1,
                symbolIndex: 0,
                symbolId: '5',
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
              symbol: 'A',
              position: {
                reelType: 'StandardReel',
                reelIndex: 1,
                symbolIndex: 2,
                symbolId: 'A',
              },
            },
            {
              symbol: 'A',
              position: {
                reelType: 'StandardReel',
                reelIndex: 2,
                symbolIndex: 0,
                symbolId: 'A',
              },
            },
            {
              symbol: 'A',
              position: {
                reelType: 'StandardReel',
                reelIndex: 2,
                symbolIndex: 1,
                symbolId: 'A',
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
            total: 9,
            played: 3,
            awarded: 0,
            remaining: 6,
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
              previous: 28,
              delta: 10,
              current: 38,
            },
            applyMultiplier: {
              totalWin: 2.7,
              totalWinSum: 2.8,
              multiplier: 28,
            },
          },
        },
        {
          reels: [
            {
              reelType: 'BoosterBeltReel',
              reelIndex: 0,
              reelSet: 'fs',
              stopIndex: 23,
              symbols: ['CH5', 'MW', 'MW', 'CH5', 'RA'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 0,
              reelSet: 'fs',
              stopIndex: 4,
              symbols: ['K', '5', 'A'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 1,
              reelSet: 'fs',
              stopIndex: 124,
              symbols: ['5', '1', 'K'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 2,
              reelSet: 'fs',
              stopIndex: 391,
              symbols: ['4', '4', 'A'],
            },
          ],
          wins: [],
          transforms: [],
          removes: [],
          freeSpins: {
            total: 9,
            played: 3,
            awarded: 0,
            remaining: 6,
          },
          features: {
            activations: [],
          },
        },
        {
          reels: [
            {
              reelType: 'BoosterBeltReel',
              reelIndex: 0,
              reelSet: 'fs',
              stopIndex: 81,
              symbols: ['CH10', 'CH25', 'MW', 'BH', 'CH5'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 0,
              reelSet: 'fs',
              stopIndex: 93,
              symbols: ['K', 'A', '4'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 1,
              reelSet: 'fs',
              stopIndex: 32,
              symbols: ['2', '5', 'A'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 2,
              reelSet: 'fs',
              stopIndex: 169,
              symbols: ['1', '1', 'K'],
            },
          ],
          wins: [],
          transforms: [],
          removes: [],
          freeSpins: {
            total: 9,
            played: 4,
            awarded: 0,
            remaining: 5,
          },
          features: {
            activations: [],
          },
        },
        {
          reels: [
            {
              reelType: 'BoosterBeltReel',
              reelIndex: 0,
              reelSet: 'fs',
              stopIndex: 7,
              symbols: ['CH5', 'CH5', 'CH25', 'RA', 'MW'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 0,
              reelSet: 'fs',
              stopIndex: 147,
              symbols: ['5', '5', '2'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 1,
              reelSet: 'fs',
              stopIndex: 98,
              symbols: ['1', 'K', '1'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 2,
              reelSet: 'fs',
              stopIndex: 315,
              symbols: ['1', '2', '4'],
            },
          ],
          wins: [],
          transforms: [],
          removes: [],
          freeSpins: {
            total: 9,
            played: 5,
            awarded: 0,
            remaining: 4,
          },
          features: {
            activations: [],
          },
        },
        {
          reels: [
            {
              reelType: 'BoosterBeltReel',
              reelIndex: 0,
              reelSet: 'fs',
              stopIndex: 42,
              symbols: ['RA', 'GA', 'BL', 'BL', 'BL'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 0,
              reelSet: 'fs',
              stopIndex: 113,
              symbols: ['2', '2', '5'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 1,
              reelSet: 'fs',
              stopIndex: 25,
              symbols: ['A', '5', '2'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 2,
              reelSet: 'fs',
              stopIndex: 207,
              symbols: ['K', 'K', '2'],
            },
          ],
          wins: [],
          transforms: [],
          removes: [],
          freeSpins: {
            total: 9,
            played: 6,
            awarded: 0,
            remaining: 3,
          },
          features: {
            activations: [],
          },
        },
        {
          reels: [
            {
              reelType: 'BoosterBeltReel',
              reelIndex: 0,
              reelSet: 'fs',
              stopIndex: 67,
              symbols: ['BH', 'CH10', 'MW', 'GA', 'RA'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 0,
              reelSet: 'fs',
              stopIndex: 67,
              symbols: ['2', 'A', '4'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 1,
              reelSet: 'fs',
              stopIndex: 45,
              symbols: ['5', 'K', 'A'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 2,
              reelSet: 'fs',
              stopIndex: 139,
              symbols: ['1', '4', 'A'],
            },
          ],
          wins: [],
          transforms: [],
          removes: [],
          freeSpins: {
            total: 9,
            played: 7,
            awarded: 0,
            remaining: 2,
          },
          features: {
            activations: [],
          },
        },
        {
          reels: [
            {
              reelType: 'BoosterBeltReel',
              reelIndex: 0,
              reelSet: 'fs',
              stopIndex: 8,
              symbols: ['RA', 'RK', 'BL', 'CH10', 'GA'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 0,
              reelSet: 'fs',
              stopIndex: 66,
              symbols: ['5', '2', '5'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 1,
              reelSet: 'fs',
              stopIndex: 132,
              symbols: ['2', '5', 'K'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 2,
              reelSet: 'fs',
              stopIndex: 441,
              symbols: ['A', '2', '4'],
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
                  symbolIndex: 0,
                  symbolId: '2',
                },
                {
                  reelType: 'StandardReel',
                  reelIndex: 0,
                  symbolIndex: 1,
                  symbolId: '2',
                },
                {
                  reelType: 'StandardReel',
                  reelIndex: 2,
                  symbolIndex: 1,
                  symbolId: '2',
                },
              ],
              ofAKind: 3,
              payout: {
                multiplier: 1,
                amount: 1,
                rawPay: 1,
                groupCount: 3,
              },
            },
          ],
          transforms: [],
          removes: [
            {
              symbol: '5',
              position: {
                reelType: 'StandardReel',
                reelIndex: 0,
                symbolIndex: 0,
                symbolId: '5',
              },
            },
            {
              symbol: '2',
              position: {
                reelType: 'StandardReel',
                reelIndex: 0,
                symbolIndex: 1,
                symbolId: '2',
              },
            },
            {
              symbol: '5',
              position: {
                reelType: 'StandardReel',
                reelIndex: 0,
                symbolIndex: 2,
                symbolId: '5',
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
              symbol: '5',
              position: {
                reelType: 'StandardReel',
                reelIndex: 1,
                symbolIndex: 1,
                symbolId: '5',
              },
            },
            {
              symbol: 'K',
              position: {
                reelType: 'StandardReel',
                reelIndex: 1,
                symbolIndex: 2,
                symbolId: 'K',
              },
            },
            {
              symbol: 'A',
              position: {
                reelType: 'StandardReel',
                reelIndex: 2,
                symbolIndex: 0,
                symbolId: 'A',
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
              symbol: '4',
              position: {
                reelType: 'StandardReel',
                reelIndex: 2,
                symbolIndex: 2,
                symbolId: '4',
              },
            },
          ],
          freeSpins: {
            total: 9,
            played: 8,
            awarded: 0,
            remaining: 1,
          },
          features: {
            activations: [
              {
                symbol: 'BL',
                position: {
                  reelType: 'BoosterBeltReel',
                  reelIndex: 0,
                  symbolIndex: 2,
                  symbolId: 'BL',
                },
                mode: 'station',
                effects: [],
              },
            ],
            globalMultiplier: {
              previous: 39,
              delta: 1,
              current: 40,
            },
            applyMultiplier: {
              totalWin: 38,
              totalWinSum: 39,
              multiplier: 39,
            },
          },
        },
        {
          reels: [
            {
              reelType: 'BoosterBeltReel',
              reelIndex: 0,
              reelSet: 'fs',
              stopIndex: 88,
              symbols: ['CH5', 'RA', 'RK', 'CH10', 'GA'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 0,
              reelSet: 'fs',
              stopIndex: 109,
              symbols: ['5', 'A', 'A'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 1,
              reelSet: 'fs',
              stopIndex: 22,
              symbols: ['2', 'K', '5'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 2,
              reelSet: 'fs',
              stopIndex: 369,
              symbols: ['4', '4', '1'],
            },
          ],
          wins: [],
          transforms: [],
          removes: [],
          freeSpins: {
            total: 9,
            played: 8,
            awarded: 0,
            remaining: 1,
          },
          features: {
            activations: [],
          },
        },
        {
          reels: [
            {
              reelType: 'BoosterBeltReel',
              reelIndex: 0,
              reelSet: 'fs',
              stopIndex: 4,
              symbols: ['BH', 'CH10', 'BL', 'CH25', 'RK'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 0,
              reelSet: 'fs',
              stopIndex: 89,
              symbols: ['5', 'K', '2'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 1,
              reelSet: 'fs',
              stopIndex: 35,
              symbols: ['1', '1', 'A'],
            },
            {
              reelType: 'StandardReel',
              reelIndex: 2,
              reelSet: 'fs',
              stopIndex: 761,
              symbols: ['4', '2', 'A'],
            },
          ],
          wins: [],
          transforms: [],
          removes: [],
          freeSpins: {
            total: 9,
            played: 9,
            awarded: 0,
            remaining: 0,
          },
          features: {
            activations: [],
          },
        },
      ],
      spinIndex: 1,
    },
  },
};
