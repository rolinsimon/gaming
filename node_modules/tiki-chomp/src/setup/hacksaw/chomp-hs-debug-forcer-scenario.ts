import { IListForcerScenarios } from '@kumu/services/services-interfaces';

export const hsDebugForcerScenario: IListForcerScenarios = {
  'win-no_win': {
    sequenceID: 'no_win',
    tags: ['', 'wa_0', 'awa_0'],
    dataEvent: [
      {
        et: 2,
        etn: 'reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)F>=8G',
              },
            },
          ],
          reelSet: 'default',
          stops: ['99', '22', '79'],
          grid: '++*4//,-.,+',
        },
      },
    ],
  },

  blackhole_30chillies: {
    sequenceID: 'blackhole_30chillies',
    tags: [
      '',
      'gridwin_2',
      'blackholeBooster',
      'chilliBooster_5',
      'blankBooster',
      'chilliBooster_25',
      'blankBooster',
      'multiplierLadder_1}',
      'collectScatters_2}',
      'wa_100',
      'awa_100',
      '',
      'wa_0',
      'awa_100',
    ],
    dataEvent: [
      {
        et: 2,
        etn: 'reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '100',
        wc: '0',
        awa: '100',
        awc: '0',
        c: {
          actions: [
            { at: 'boosterBelt', data: { g: '-)F58H5' } },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '6',
                mask: '100010001',
                count: '3',
              },
            },
            { at: 'blackholeBooster', data: { p: '2', i: '16' } },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '0',
                i: '30',
                rarity: 'bronze',
                m: '5',
                oldGlobalM: '0',
                newGlobalM: '5',
              },
            },
            { at: 'blankBooster', data: { boosterPos: '1', i: '13' } },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '3',
                i: '32',
                rarity: 'gold',
                m: '25',
                oldGlobalM: '5',
                newGlobalM: '30',
              },
            },
            { at: 'blankBooster', data: { boosterPos: '4', i: '13' } },
            {
              at: 'multiplierLadder',
              data: { oldLadderStep: '0', newLadderStep: '1' },
            },
            {
              at: 'collectScatters',
              data: { h: '010001000', v: '2', oldCount: '0', newCount: '2' },
            },
          ],
          reelSet: 'default',
          stops: ['83', '81', '144'],
          grid: '++.4+).4,+.',
        },
      },
      {
        et: 2,
        etn: 'respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '100',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)F?7F8' } }],
          reelSet: 'default',
          stops: ['51', '73', '94'],
          grid: '+++,+)**))-',
        },
      },
    ],
  },
  donWin: {
    sequenceID: 'donWin',
    tags: [
      'belt',
      'gridwin_S',
      'bonusfeaturewon_fs_9',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      '',
      'wa_0',
      'awa_0',
    ],
    dataEvent: [
      {
        et: 2,
        etn: 'reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            { at: 'boosterBelt', data: { g: '-)5H5>?' } },
            {
              at: 'gridwin',
              data: {
                winAmount: '0',
                symbol: '12',
                mask: '100011000',
                count: '3',
              },
            },
            { at: 'bonusfeaturewon', data: { bfw: 'fs', bfc: '9' } },
          ],
          reelSet: 'default',
          stops: ['113', '18', '121'],
          grid: '++4,+)44.)-',
        },
      },
      {
        et: 2,
        etn: 'feature_enter',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: { bonusFeatureWon: 'fs', bonusFeatureCount: '9' },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)GH7H8' } }],
          reelSet: 'fs',
          stops: ['26', '133', '69'],
          grid: '++-.-/.),*)',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)>5H?5' } }],
          reelSet: 'fs',
          stops: ['124', '53', '43'],
          grid: '+++*+-,/,,)',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)F6F>F' } }],
          reelSet: 'fs',
          stops: ['128', '91', '136'],
          grid: '++,+++*-/.)',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)5F6?H' } }],
          reelSet: 'fs',
          stops: ['61', '39', '94'],
          grid: '++*,+/+*-,-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)7?8GH' } }],
          reelSet: 'fs',
          stops: ['113', '26', '107'],
          grid: '++*.-..,-*/',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)F6HG>' } }],
          reelSet: 'fs',
          stops: ['98', '0', '69'],
          grid: '++-/--*).+)',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)G6G68' } }],
          reelSet: 'fs',
          stops: ['83', '132', '77'],
          grid: '++-+*).)+./',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)5G6H5' } }],
          reelSet: 'fs',
          stops: ['95', '51', '130'],
          grid: '++*/-././*+',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)G8GHH' } }],
          reelSet: 'fs',
          stops: ['116', '26', '32'],
          grid: '++)./..//**',
        },
      },
      {
        et: 2,
        etn: 'don_result',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: { actions: [{ at: 'donWin', data: { winAmount: '0' } }] },
      },
      {
        et: 2,
        etn: 'feature_exit',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {},
      },
    ],
  },
  'Win-chilli10': {
    sequenceID: 'Win-chilli10',
    tags: [
      'belt',
      'gridwin_K',
      'chilliBooster_10',
      '',
      'collectScatters_1}',
      'wa_10',
      'awa_10',
      'belt',
      'gridwin_4',
      'totalWin_12}',
      'lowRemoveBooster_RQ}',
      '',
      'wa_600',
      'awa_610',
      'belt',
      'wa_0',
      'awa_610',
    ],
    dataEvent: [
      {
        et: 2,
        etn: 'reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '10',
        wc: '0',
        awa: '10',
        awc: '0',
        c: {
          actions: [
            { at: 'boosterBelt', data: { g: '-)6=G8>' } },
            {
              at: 'gridwin',
              data: {
                winAmount: '10',
                symbol: '2',
                mask: '001010100',
                count: '3',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '2',
                i: '31',
                rarity: 'silver',
                m: '10',
                oldGlobalM: '1',
                newGlobalM: '11',
              },
            },
            { at: 'multiplierSteps', data: { m: '1', oldM: '11', newM: '12' } },
            {
              at: 'collectScatters',
              data: { h: '000000010', v: '1', oldCount: '0', newCount: '1' },
            },
          ],
          reelSet: 'default',
          stops: ['75', '86', '58'],
          grid: '++/.*)***4+',
        },
      },
      {
        et: 2,
        etn: 'respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '600',
        wc: '0',
        awa: '610',
        awc: '0',
        c: {
          actions: [
            { at: 'boosterBelt', data: { g: '-)66=8>' } },
            {
              at: 'gridwin',
              data: {
                winAmount: '50',
                symbol: '5',
                mask: '000101010',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: { winAmount: '550', m: '12', totalWinSum: '600' },
            },
            { at: 'lowRemoveBooster', data: { boosterPos: '2', i: '21' } },
            { at: 'multiplierSteps', data: { m: '1', oldM: '12', newM: '13' } },
          ],
          reelSet: 'default',
          stops: ['88', '76', '17'],
          grid: '++/.*-.---.',
        },
      },
      {
        et: 2,
        etn: 'respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '610',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)F668>' } }],
          reelSet: 'default',
          stops: ['44', '38', '7'],
          grid: '++/..-,**++',
        },
      },
    ],
  },

  'win-bugpopup': {
    sequenceID: 'win-notAline',
    tags: ['txt.include'],
    dataEvent: [
      {
        et: 2,
        etn: 'reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)F8G>5',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '0',
                symbol: '12',
                mask: '100001010',
                count: '3',
              },
            },
            {
              at: 'bonusfeaturewon',
              data: {
                bfw: 'fs',
                bfc: '9',
              },
            },
          ],
          reelSet: 'default',
          stops: ['99', '17', '88'],
          grid: '++4../,4.4)',
        },
      },
      {
        et: 2,
        etn: 'feature_enter',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          bonusFeatureWon: 'fs',
          bonusFeatureCount: '9',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)6=66?',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['70', '48', '6'],
          grid: '++.,.-))+/*',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)78?7=',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['85', '14', '135'],
          grid: '+++,+-.+/.-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)6>8?7',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['82', '30', '62'],
          grid: '+++/--**).+',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)=H75G',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['132', '12', '138'],
          grid: '+++,)+/**,+',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)7F=>F',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['139', '117', '55'],
          grid: '+++,.*/)+.+',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)HFH>?',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['0', '36', '60'],
          grid: '++.)+.+-).-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)856?H',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['91', '67', '97'],
          grid: '++-,).*/)+.',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)H7H5?',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['95', '89', '113'],
          grid: '++*/-.)//+)',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)H>776',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['127', '101', '116'],
          grid: '++**),/.+.*',
        },
      },
      {
        et: 2,
        etn: 'don_result',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'donWin',
              data: {
                winAmount: '0',
              },
            },
          ],
        },
      },
      {
        et: 2,
        etn: 'feature_exit',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {},
      },
    ],
  },

  'PreviousFS-Win+NoFsWin': {
    sequenceID: 'PreviousFS-Win+NoFsWin',
    tags: [
      'belt',
      'gridwin_K',
      'chilliBooster_25',
      '',
      'collectScatters_3}',
      'wa_10',
      'awa_10',
      'belt',
      'gridwin_S',
      'bonusfeaturewon_fs_9',
      'wa_0',
      'awa_10',
      'belt',
      'wa_0',
      'awa_10',
      'belt',
      'wa_0',
      'awa_10',
      'belt',
      'wa_0',
      'awa_10',
      'belt',
      'wa_0',
      'awa_10',
      'belt',
      'wa_0',
      'awa_10',
      'belt',
      'wa_0',
      'awa_10',
      'belt',
      'wa_0',
      'awa_10',
      'belt',
      'wa_0',
      'awa_10',
      'belt',
      'wa_0',
      'awa_10',
      '',
      'wa_0',
      'awa_10',
    ],
    dataEvent: [
      {
        et: 2,
        etn: 'reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '10',
        wc: '0',
        awa: '10',
        awc: '0',
        c: {
          actions: [
            { at: 'boosterBelt', data: { g: '-)75HF7' } },
            {
              at: 'gridwin',
              data: {
                winAmount: '10',
                symbol: '2',
                mask: '000111000',
                count: '3',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '2',
                i: '32',
                rarity: 'gold',
                m: '25',
                oldGlobalM: '1',
                newGlobalM: '26',
              },
            },
            { at: 'multiplierSteps', data: { m: '1', oldM: '26', newM: '27' } },
            {
              at: 'collectScatters',
              data: { h: '100000011', v: '3', oldCount: '0', newCount: '3' },
            },
          ],
          reelSet: 'default',
          stops: ['26', '27', '33'],
          grid: '++4./***/44',
        },
      },
      {
        et: 2,
        etn: 'respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '10',
        awc: '0',
        c: {
          actions: [
            { at: 'boosterBelt', data: { g: '-)675F7' } },
            {
              at: 'gridwin',
              data: {
                winAmount: '0',
                symbol: '12',
                mask: '000000000',
                count: '3',
              },
            },
            { at: 'bonusfeaturewon', data: { bfw: 'fs', bfc: '9' } },
          ],
          reelSet: 'default',
          stops: ['64', '129', '118'],
          grid: '+++,*-**.,-',
        },
      },
      {
        et: 2,
        etn: 'feature_enter',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '10',
        awc: '0',
        c: { bonusFeatureWon: 'fs', bonusFeatureCount: '9' },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '10',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)FH5G=' } }],
          reelSet: 'fs',
          stops: ['34', '31', '23'],
          grid: '++.*-+./*.*',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '10',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)H7F=F' } }],
          reelSet: 'fs',
          stops: ['25', '67', '102'],
          grid: '+++,,-*//+)',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '10',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)H=8H5' } }],
          reelSet: 'fs',
          stops: ['83', '73', '1'],
          grid: '++-,,)*,+)-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '10',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)F78?>' } }],
          reelSet: 'fs',
          stops: ['103', '56', '101'],
          grid: '++/)*+.,,-/',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '10',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)F55FF' } }],
          reelSet: 'fs',
          stops: ['139', '120', '3'],
          grid: '+++.-*/++,+',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '10',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)G?>76' } }],
          reelSet: 'fs',
          stops: ['103', '41', '37'],
          grid: '++/,++//,-)',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '10',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)76F?H' } }],
          reelSet: 'fs',
          stops: ['120', '139', '79'],
          grid: '++-)/+,-/*+',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '10',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)G85H7' } }],
          reelSet: 'fs',
          stops: ['109', '129', '54'],
          grid: '++/**.)./,)',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '10',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)?G=G7' } }],
          reelSet: 'fs',
          stops: ['61', '117', '72'],
          grid: '++*,///--.-',
        },
      },
      {
        et: 2,
        etn: 'don_result',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '10',
        awc: '0',
        c: { actions: [{ at: 'donWin', data: { winAmount: '0' } }] },
      },
      {
        et: 2,
        etn: 'feature_exit',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '10',
        awc: '0',
        c: {},
      },
    ],
  },
  'FS-G_BlackHole': {
    sequenceID: 'FS-G_BlackHole',
    tags: [],
    dataEvent: [
      {
        et: 2,
        etn: 'reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)6G7>=',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '0',
                symbol: '12',
                mask: '000001110',
                count: '3',
              },
            },
            {
              at: 'bonusfeaturewon',
              data: {
                bfw: 'fs',
                bfc: '9',
              },
            },
          ],
          reelSet: 'default',
          stops: ['86', '120', '55'],
          grid: '++*....444+',
        },
      },
      {
        et: 2,
        etn: 'feature_enter',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          bonusFeatureWon: 'fs',
          bonusFeatureCount: '9',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)>=766',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['98', '118', '30'],
          grid: '++-/--./../',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)F67F?',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['86', '82', '118'],
          grid: '++-.*/+*,.-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)FG66H',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['145', '90', '18'],
          grid: '++/)-*+..**',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)>FF8H',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['106', '0', '122'],
          grid: '++//,**-)+-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)GF=8G',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '50',
                symbol: '4',
                mask: '000000111',
                count: '3',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '50',
                symbol: '4',
                mask: '000010101',
                count: '3',
              },
            },
            {
              at: 'lowRemoveBooster',
              data: {
                boosterPos: '2',
                i: '21',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '2',
                oldM: '1',
                newM: '3',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['129', '110', '145'],
          grid: '+++*./,.,,,',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)6GF8G',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['107', '23', '78'],
          grid: '++*,*/,//,-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)776?8',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['121', '27', '75'],
          grid: '+++.-/*.-,*',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)GF85?',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '6',
                mask: '111000000',
                count: '3',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '50',
                symbol: '5',
                mask: '000010101',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '300',
                m: '3',
                totalWinSum: '450',
              },
            },
            {
              at: 'blackholeBooster',
              data: {
                p: '2',
                i: '16',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '0',
                i: '31',
                rarity: 'silver',
                m: '10',
                oldGlobalM: '3',
                newGlobalM: '13',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '1',
                i: '30',
                rarity: 'bronze',
                m: '5',
                oldGlobalM: '13',
                newGlobalM: '18',
              },
            },
            {
              at: 'blankBooster',
              data: {
                boosterPos: '3',
                i: '13',
              },
            },
            {
              at: 'lowRemoveBooster',
              data: {
                boosterPos: '4',
                i: '23',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '2',
                oldM: '18',
                newM: '20',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['67', '115', '28'],
          grid: '++...+-+-,-',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)7G>F8',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '7',
                mask: '000111000',
                count: '3',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '7',
                mask: '000101010',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '3800',
                m: '20',
                totalWinSum: '4000',
              },
            },
            {
              at: 'lowRemoveBooster',
              data: {
                boosterPos: '2',
                i: '22',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '2',
                oldM: '20',
                newM: '22',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['47', '49', '113'],
          grid: '++*,-///-/-',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)77GF8',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['114', '112', '125'],
          grid: '++.,--.-/,/',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)5665F',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['135', '19', '37'],
          grid: '++,,-,,/,..',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)77H8G',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['68', '68', '124'],
          grid: '++..--,,./-',
        },
      },
      {
        et: 2,
        etn: 'feature_exit',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {},
      },
      {
        et: 2,
        etn: 'pick',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'np_totalBonusWin',
              data: {
                w: '4550',
              },
            },
          ],
          choice: 'double_or_nothing',
        },
      },
      {
        et: 2,
        etn: 'don_result',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {},
      },
    ],
  },

  'FS-BigWin': {
    sequenceID: 'FS-BigWin',
    tags: [
      'belt',
      'gridwin_S',
      'bonusfeaturewon_fs_4_18',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'gridwin_Q',
      'totalWin_5}',
      'maxWinWheelBooster_undefined}',
      '',
      '',
      'wa_0',
      'awa_0',
      'belt',
      'gridwin_1',
      'totalWin_6}',
      'chilliBooster_5',
      '',
      'wa_0',
      'awa_0',
      'belt',
      'gridwin_4',
      'totalWin_12}',
      'maxWinWheelBooster_undefined}',
      '',
      '',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'gridwin_Q',
      'totalWin_13}',
      'lowRemoveBooster_RQ}',
      '',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'gridwin_K',
      'totalWin_14}',
      'chilliBooster_25',
      '',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'gridwin_1',
      'totalWin_40}',
      'lowRemoveBooster_RK}',
      '',
      'wa_0',
      'awa_0',
      'belt',
      'gridwin_A',
      'totalWin_41}',
      'maxWinWheelBooster_undefined}',
      '',
      '',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'gridwin_5',
      'totalWin_42}',
      'goldenAppleBooster_3',
      '',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      '',
      'wa_0',
      'awa_0',
      '',
      'wa_76060',
      'awa_76060',
    ],
    dataEvent: [
      {
        et: 2,
        etn: 'reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            { at: 'boosterBelt', data: { g: '-)5>=FH' } },
            {
              at: 'gridwin',
              data: {
                winAmount: '0',
                symbol: '12',
                mask: '111011001',
                count: '6',
              },
            },
            { at: 'bonusfeaturewon', data: { bfw: 'fs_4', bfc: '18' } },
          ],
          reelSet: 'default',
          stops: ['0', '0', '0'],
          grid: '++444,44,*4',
        },
      },
      {
        et: 2,
        etn: 'feature_enter',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: { bonusFeatureWon: 'fs_4', bonusFeatureCount: '18' },
      },
      {
        et: 2,
        etn: 'fs_4_reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)5?>=6' } }],
          reelSet: 'fs',
          stops: ['129', '24', '86'],
          grid: '+++,-/,*,..',
        },
      },
      {
        et: 2,
        etn: 'fs_4_reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)7787G' } }],
          reelSet: 'fs',
          stops: ['140', '20', '1'],
          grid: '++*),+.,),-',
        },
      },
      {
        et: 2,
        etn: 'fs_4_reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)=8FGF' } }],
          reelSet: 'fs',
          stops: ['15', '93', '12'],
          grid: '++,.-.,+*++',
        },
      },
      {
        et: 2,
        etn: 'fs_4_reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            { at: 'boosterBelt', data: { g: '-)7F7?F' } },
            {
              at: 'gridwin',
              data: {
                winAmount: '10',
                symbol: '1',
                mask: '100010001',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: { winAmount: '40', m: '5', totalWinSum: '50' },
            },
            {
              at: 'maxWinWheelBooster',
              data: {
                boosterPos: '2',
                wheelResult: {
                  at: 'wheel',
                  data: {
                    result: { value: '50' },
                    stop: '4',
                    name: 'wheel_bad',
                  },
                },
              },
            },
            { at: 'wheelWin', data: { winAmount: '5000' } },
            { at: 'multiplierSteps', data: { m: '1', oldM: '5', newM: '6' } },
          ],
          reelSet: 'fs',
          stops: ['101', '89', '127'],
          grid: '++)//,))/+)',
        },
      },
      {
        et: 2,
        etn: 'fs_4_respin',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            { at: 'boosterBelt', data: { g: '-)=7F?F' } },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '7',
                mask: '111000000',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: { winAmount: '500', m: '6', totalWinSum: '600' },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '2',
                i: '30',
                rarity: 'bronze',
                m: '5',
                oldGlobalM: '6',
                newGlobalM: '11',
              },
            },
            { at: 'multiplierSteps', data: { m: '1', oldM: '11', newM: '12' } },
          ],
          reelSet: 'fs',
          stops: ['97', '118', '109'],
          grid: '++///-.)-.-',
        },
      },
      {
        et: 2,
        etn: 'fs_4_respin',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            { at: 'boosterBelt', data: { g: '-)6=7?F' } },
            {
              at: 'gridwin',
              data: {
                winAmount: '50',
                symbol: '5',
                mask: '000111000',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: { winAmount: '550', m: '12', totalWinSum: '600' },
            },
            {
              at: 'maxWinWheelBooster',
              data: {
                boosterPos: '2',
                wheelResult: {
                  at: 'wheel',
                  data: {
                    result: { value: '50' },
                    stop: '4',
                    name: 'wheel_bad',
                  },
                },
              },
            },
            { at: 'wheelWin', data: { winAmount: '5000' } },
            { at: 'multiplierSteps', data: { m: '1', oldM: '12', newM: '13' } },
          ],
          reelSet: 'fs',
          stops: ['119', '126', '85'],
          grid: '++,)----+.*',
        },
      },
      {
        et: 2,
        etn: 'fs_4_respin',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)H6=?F' } }],
          reelSet: 'fs',
          stops: ['141', '58', '27'],
          grid: '+++-.),...+',
        },
      },
      {
        et: 2,
        etn: 'fs_4_reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            { at: 'boosterBelt', data: { g: '-)GF=>6' } },
            {
              at: 'gridwin',
              data: {
                winAmount: '10',
                symbol: '1',
                mask: '000111000',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: { winAmount: '120', m: '13', totalWinSum: '130' },
            },
            { at: 'lowRemoveBooster', data: { boosterPos: '2', i: '21' } },
            { at: 'multiplierSteps', data: { m: '1', oldM: '13', newM: '14' } },
          ],
          reelSet: 'fs',
          stops: ['115', '89', '124'],
          grid: '++-/-))).++',
        },
      },
      {
        et: 2,
        etn: 'fs_4_respin',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)GGF>6' } }],
          reelSet: 'fs',
          stops: ['46', '107', '12'],
          grid: '+++,-*.+/.+',
        },
      },
      {
        et: 2,
        etn: 'fs_4_reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)6675G' } }],
          reelSet: 'fs',
          stops: ['0', '111', '108'],
          grid: '++.,,.,/.+-',
        },
      },
      {
        et: 2,
        etn: 'fs_4_reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)58G66' } }],
          reelSet: 'fs',
          stops: ['36', '9', '7'],
          grid: '++*..,,*/-+',
        },
      },
      {
        et: 2,
        etn: 'fs_4_reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)?7F>8' } }],
          reelSet: 'fs',
          stops: ['144', '100', '48'],
          grid: '++..+/*-*/+',
        },
      },
      {
        et: 2,
        etn: 'fs_4_reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)F85?7' } }],
          reelSet: 'fs',
          stops: ['72', '16', '53'],
          grid: '+++.//.*,,.',
        },
      },
      {
        et: 2,
        etn: 'fs_4_reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)G6>H6' } }],
          reelSet: 'fs',
          stops: ['42', '123', '12'],
          grid: '++.,-./+,*+',
        },
      },
      {
        et: 2,
        etn: 'fs_4_reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)556>8' } }],
          reelSet: 'fs',
          stops: ['49', '142', '16'],
          grid: '++-,+/.*,--',
        },
      },
      {
        et: 2,
        etn: 'fs_4_reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)6F778' } }],
          reelSet: 'fs',
          stops: ['20', '116', '32'],
          grid: '++*-/-,/./*',
        },
      },
      {
        et: 2,
        etn: 'fs_4_reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            { at: 'boosterBelt', data: { g: '-)?5HG>' } },
            {
              at: 'gridwin',
              data: {
                winAmount: '10',
                symbol: '2',
                mask: '010101000',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: { winAmount: '130', m: '14', totalWinSum: '140' },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '2',
                i: '32',
                rarity: 'gold',
                m: '25',
                oldGlobalM: '14',
                newGlobalM: '39',
              },
            },
            { at: 'multiplierSteps', data: { m: '1', oldM: '39', newM: '40' } },
          ],
          reelSet: 'fs',
          stops: ['60', '101', '57'],
          grid: '++**+*/*/.*',
        },
      },
      {
        et: 2,
        etn: 'fs_4_respin',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)7?5G>' } }],
          reelSet: 'fs',
          stops: ['115', '34', '6'],
          grid: '++-/..*+..*',
        },
      },
      {
        et: 2,
        etn: 'fs_4_reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            { at: 'boosterBelt', data: { g: '-)77>G6' } },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '7',
                mask: '000000111',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: { winAmount: '3900', m: '40', totalWinSum: '4000' },
            },
            { at: 'lowRemoveBooster', data: { boosterPos: '2', i: '22' } },
            { at: 'multiplierSteps', data: { m: '1', oldM: '40', newM: '41' } },
          ],
          reelSet: 'fs',
          stops: ['46', '11', '22'],
          grid: '+++--*,-///',
        },
      },
      {
        et: 2,
        etn: 'fs_4_respin',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            { at: 'boosterBelt', data: { g: '-)G77G6' } },
            {
              at: 'gridwin',
              data: {
                winAmount: '10',
                symbol: '3',
                mask: '000101010',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: { winAmount: '400', m: '41', totalWinSum: '410' },
            },
            {
              at: 'maxWinWheelBooster',
              data: {
                boosterPos: '2',
                wheelResult: {
                  at: 'wheel',
                  data: {
                    result: { value: '200' },
                    stop: '7',
                    name: 'wheel_bad',
                  },
                },
              },
            },
            { at: 'wheelWin', data: { winAmount: '20000' } },
            { at: 'multiplierSteps', data: { m: '1', oldM: '41', newM: '42' } },
          ],
          reelSet: 'fs',
          stops: ['120', '133', '16'],
          grid: '++-.++.+/+-',
        },
      },
      {
        et: 2,
        etn: 'fs_4_respin',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)7G7G6' } }],
          reelSet: 'fs',
          stops: ['75', '29', '120'],
          grid: '++/,-,/+/.,',
        },
      },
      {
        et: 2,
        etn: 'fs_4_reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)6?855' } }],
          reelSet: 'fs',
          stops: ['69', '14', '128'],
          grid: '++-,+../-.-',
        },
      },
      {
        et: 2,
        etn: 'fs_4_reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)8666?' } }],
          reelSet: 'fs',
          stops: ['22', '7', '128'],
          grid: '++./+-,/,.-',
        },
      },
      {
        et: 2,
        etn: 'fs_4_reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)G?HFG' } }],
          reelSet: 'fs',
          stops: ['102', '108', '54'],
          grid: '++,.-/..+,/',
        },
      },
      {
        et: 2,
        etn: 'fs_4_reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            { at: 'boosterBelt', data: { g: '-)8665?' } },
            {
              at: 'gridwin',
              data: {
                winAmount: '50',
                symbol: '4',
                mask: '111000000',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: { winAmount: '2050', m: '42', totalWinSum: '2100' },
            },
            {
              at: 'goldenAppleBooster',
              data: {
                boosterPos: '2',
                i: '14',
                s: '3',
                oldS: '18',
                newS: '21',
              },
            },
            { at: 'multiplierSteps', data: { m: '1', oldM: '42', newM: '43' } },
          ],
          reelSet: 'fs',
          stops: ['119', '75', '108'],
          grid: '++,,,-./+.-',
        },
      },
      {
        et: 2,
        etn: 'fs_4_respin',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)5865?' } }],
          reelSet: 'fs',
          stops: ['25', '93', '49'],
          grid: '+++.+-,+/+-',
        },
      },
      {
        et: 2,
        etn: 'fs_4_reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)?8H65' } }],
          reelSet: 'fs',
          stops: ['13', '19', '73'],
          grid: '+++,-,,-,./',
        },
      },
      {
        et: 2,
        etn: 'fs_4_reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)G5G?8' } }],
          reelSet: 'fs',
          stops: ['27', '35', '9'],
          grid: '++/.+,///+.',
        },
      },
      {
        et: 2,
        etn: 'fs_4_reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)HH86?' } }],
          reelSet: 'fs',
          stops: ['53', '73', '82'],
          grid: '+++,-/./+,+',
        },
      },
      {
        et: 2,
        etn: 'feature_exit',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {},
      },
      {
        et: 2,
        etn: 'pick',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'np_totalBonusWin', data: { w: '38030' } }],
          choice: 'double_or_nothing',
        },
      },
      {
        et: 2,
        etn: 'don_result',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '76060',
        wc: '0',
        awa: '76060',
        awc: '0',
        c: { actions: [{ at: 'payout', data: { winAmount: '76060' } }] },
      },
    ],
  },
  'bug-multiplier9': {
    sequenceID: 'bug-multiplier9',
    tags: ['', 'wa_8700', 'awa_8700'],
    dataEvent: [
      {
        et: 2,
        etn: 'reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)7>GG=',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '0',
                symbol: '12',
                mask: '010100001',
                count: '3',
              },
            },
            {
              at: 'bonusfeaturewon',
              data: {
                bfw: 'fs',
                bfc: '9',
              },
            },
          ],
          reelSet: 'default',
          stops: ['61', '136', '42'],
          grid: '++/4+4*+./4',
        },
      },
      {
        et: 2,
        etn: 'feature_enter',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          bonusFeatureWon: 'fs',
          bonusFeatureCount: '9',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)H=H7G',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '10',
                symbol: '2',
                mask: '111000000',
                count: '3',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '2',
                i: '32',
                rarity: 'gold',
                m: '25',
                oldGlobalM: '1',
                newGlobalM: '26',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '26',
                newM: '27',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['61', '87', '20'],
          grid: '++***//+-/-',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)GH=7G',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '6',
                mask: '000000111',
                count: '3',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '6',
                mask: '000010101',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '5200',
                m: '27',
                totalWinSum: '5400',
              },
            },
            {
              at: 'lowRemoveBooster',
              data: {
                boosterPos: '2',
                i: '21',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '2',
                oldM: '27',
                newM: '29',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['40', '118', '115'],
          grid: '++,/)+.)...',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)FGH7G',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['6', '90', '23'],
          grid: '++./-,+/,**',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)5756G',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '10',
                symbol: '2',
                mask: '000101010',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '280',
                m: '29',
                totalWinSum: '290',
              },
            },
            {
              at: 'blankBooster',
              data: {
                boosterPos: '2',
                i: '13',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '29',
                newM: '30',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['29', '66', '24'],
          grid: '++/./*,*,**',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)8576G',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['42', '31', '2'],
          grid: '++.*,..-,.+',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)5?H58',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['72', '13', '47'],
          grid: '+++/+/,+,.-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)?5665',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '6',
                mask: '010101000',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '2900',
                m: '30',
                totalWinSum: '3000',
              },
            },
            {
              at: 'goldenAppleBooster',
              data: {
                boosterPos: '2',
                i: '14',
                s: '3',
                oldS: '9',
                newS: '12',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '30',
                newM: '31',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['147', '38', '144'],
          grid: '++../.,..+.',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)H?565',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['88', '118', '127'],
          grid: '++,//+.-+.+',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)557GF',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['81', '75', '111'],
          grid: '++**-+.--.-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)76>?F',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['136', '20', '91'],
          grid: '+++,-,../,+',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)6?HG8',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['5', '69', '23'],
          grid: '++*+-.//,.*',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)66765',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['46', '45', '135'],
          grid: '+++.+**+/*-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)>7?67',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['2', '128', '37'],
          grid: '++..+**/,-.',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)F578H',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['19', '124', '124'],
          grid: '++./-**--,+',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)7H5>F',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['32', '119', '15'],
          grid: '++/.+,.+./*',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)6>66F',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['126', '29', '74'],
          grid: '++,,-*/-,*.',
        },
      },
      {
        et: 2,
        etn: 'feature_exit',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {},
      },
      {
        et: 2,
        etn: 'pick',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'np_totalBonusWin',
              data: {
                w: '8700',
              },
            },
          ],
          choice: 'double_or_nothing',
        },
      },
      {
        et: 2,
        etn: 'don_result',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '8700',
        wc: '0',
        awa: '8700',
        awc: '0',
        c: {
          actions: [
            {
              at: 'payout',
              data: {
                winAmount: '8700',
              },
            },
          ],
        },
      },
    ],
  },
  'Win-Chilli_RemoveA': {
    sequenceID: 'Win-Chilli_RemoveA',
    tags: [
      'belt',
      'gridwin_2',
      'chilliBooster_10',
      'multiplierSteps_undefined}',
      'wa_100',
      'awa_100',
      'belt',
      'gridwin_1',
      'totalWin_12}',
      'lowRemoveBooster_RA}',
      'multiplierSteps_undefined}',
      'wa_1200',
      'awa_1300',
      'belt',
      'wa_0',
      'awa_1300',
    ],
    dataEvent: [
      {
        et: 2,
        etn: 'reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '100',
        wc: '0',
        awa: '100',
        awc: '0',
        c: {
          actions: [
            { at: 'boosterBelt', data: { g: '-)H?G57' } },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '6',
                mask: '000010101',
                count: '3',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '2',
                i: '31',
                rarity: 'silver',
                m: '10',
                oldGlobalM: '1',
                newGlobalM: '11',
              },
            },
            { at: 'multiplierSteps', data: { m: '1', oldM: '11', newM: '12' } },
          ],
          reelSet: 'default',
          stops: ['61', '56', '26'],
          grid: '++/)*)...-.',
        },
      },
      {
        et: 2,
        etn: 'respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '1200',
        wc: '0',
        awa: '1300',
        awc: '0',
        c: {
          actions: [
            { at: 'boosterBelt', data: { g: '-)FH?57' } },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '7',
                mask: '000010101',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: { winAmount: '1100', m: '12', totalWinSum: '1200' },
            },
            { at: 'lowRemoveBooster', data: { boosterPos: '2', i: '23' } },
            { at: 'multiplierSteps', data: { m: '1', oldM: '12', newM: '13' } },
          ],
          reelSet: 'default',
          stops: ['95', '121', '81'],
          grid: '+++.+,/)/./',
        },
      },
      {
        et: 2,
        etn: 'respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1300',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)>FH57' } }],
          reelSet: 'default',
          stops: ['96', '36', '111'],
          grid: '++,)-/*-*.-',
        },
      },
    ],
  },
  'Win-niceOne_x55': {
    sequenceID: 'Win-niceOne_x55',
    tags: [
      'belt',
      'gridwin_2',
      'gridwin_K',
      'chilliBooster_25',
      'multiplierSteps_undefined}',
      'collectScatters_2}',
      'wa_110',
      'awa_110',
      'belt',
      'gridwin_A',
      'totalWin_28}',
      'blankBooster',
      'multiplierSteps_undefined}',
      'wa_280',
      'awa_390',
      'belt',
      'gridwin_2',
      'totalWin_29}',
      'lowRemoveBooster_RK}',
      'multiplierSteps_undefined}',
      'wa_2900',
      'awa_3290',
      'belt',
      'gridwin_1',
      'gridwin_1',
      'totalWin_30}',
      'chilliBooster_25',
      'multiplierSteps_undefined}',
      'wa_6000',
      'awa_9290',
      'belt',
      'wa_0',
      'awa_9290',
    ],
    dataEvent: [
      {
        et: 2,
        etn: 'reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '110',
        wc: '0',
        awa: '110',
        awc: '0',
        c: {
          actions: [
            { at: 'boosterBelt', data: { g: '-)>5H=?' } },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '6',
                mask: '000101010',
                count: '3',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '10',
                symbol: '2',
                mask: '000010101',
                count: '3',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '2',
                i: '32',
                rarity: 'gold',
                m: '25',
                oldGlobalM: '1',
                newGlobalM: '26',
              },
            },
            { at: 'multiplierSteps', data: { m: '2', oldM: '26', newM: '28' } },
            {
              at: 'collectScatters',
              data: { h: '101000000', v: '2', oldCount: '0', newCount: '2' },
            },
          ],
          reelSet: 'default',
          stops: ['18', '91', '116'],
          grid: '++4+4.*.*.*',
        },
      },
      {
        et: 2,
        etn: 'respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '280',
        wc: '0',
        awa: '390',
        awc: '0',
        c: {
          actions: [
            { at: 'boosterBelt', data: { g: '-)H>5=?' } },
            {
              at: 'gridwin',
              data: {
                winAmount: '10',
                symbol: '3',
                mask: '111000000',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: { winAmount: '270', m: '28', totalWinSum: '280' },
            },
            { at: 'blankBooster', data: { boosterPos: '2', i: '13' } },
            { at: 'multiplierSteps', data: { m: '1', oldM: '28', newM: '29' } },
          ],
          reelSet: 'default',
          stops: ['8', '37', '14'],
          grid: '+++++,.+),)',
        },
      },
      {
        et: 2,
        etn: 'respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '2900',
        wc: '0',
        awa: '3290',
        awc: '0',
        c: {
          actions: [
            { at: 'boosterBelt', data: { g: '-)5H>=?' } },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '6',
                mask: '101010000',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: { winAmount: '2800', m: '29', totalWinSum: '2900' },
            },
            { at: 'lowRemoveBooster', data: { boosterPos: '2', i: '22' } },
            { at: 'multiplierSteps', data: { m: '1', oldM: '29', newM: '30' } },
          ],
          reelSet: 'default',
          stops: ['91', '99', '117'],
          grid: '++.,.).*,**',
        },
      },
      {
        et: 2,
        etn: 'respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '6000',
        wc: '0',
        awa: '9290',
        awc: '0',
        c: {
          actions: [
            { at: 'boosterBelt', data: { g: '-)H5H=?' } },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '7',
                mask: '000000111',
                count: '3',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '7',
                mask: '000010101',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: { winAmount: '5800', m: '30', totalWinSum: '6000' },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '2',
                i: '32',
                rarity: 'gold',
                m: '25',
                oldGlobalM: '30',
                newGlobalM: '55',
              },
            },
            { at: 'multiplierSteps', data: { m: '2', oldM: '55', newM: '57' } },
          ],
          reelSet: 'default',
          stops: ['67', '49', '143'],
          grid: '++-)++/+///',
        },
      },
      {
        et: 2,
        etn: 'respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '9290',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)FH5=?' } }],
          reelSet: 'default',
          stops: ['96', '72', '104'],
          grid: '++,,)/,++.-',
        },
      },
    ],
  },
  'FS-GoldenApple': {
    sequenceID: '-FS-GoldenApple',
    tags: ['', 'wa_120', 'awa_120'],
    dataEvent: [
      {
        et: 2,
        etn: 'reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)6HH5G',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '0',
                symbol: '12',
                mask: '111000000',
                count: '3',
              },
            },
            {
              at: 'bonusfeaturewon',
              data: {
                bfw: 'fs',
                bfc: '9',
              },
            },
          ],
          reelSet: 'default',
          stops: ['72', '86', '65'],
          grid: '++444/*.-/)',
        },
      },
      {
        et: 2,
        etn: 'feature_enter',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          bonusFeatureWon: 'fs',
          bonusFeatureCount: '9',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)F6HH=',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['71', '134', '87'],
          grid: '++-.*+*./,+',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)7G=HF',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '7',
                mask: '000000111',
                count: '3',
              },
            },
            {
              at: 'lowRemoveBooster',
              data: {
                boosterPos: '2',
                i: '21',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '1',
                newM: '2',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['60', '40', '50'],
          grid: '++*+)*,-///',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)87GHF',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['58', '102', '139'],
          grid: '++,/*/.+*/+',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)?785G',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['123', '136', '45'],
          grid: '++/,/+.---+',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)58?>F',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['118', '23', '51'],
          grid: '++/,-,,/-,+',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)F>56H',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['114', '22', '75'],
          grid: '++.,--,.*,*',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)8?6GH',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['77', '16', '73'],
          grid: '++/.--.-/,/',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)5G658',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '10',
                symbol: '3',
                mask: '000101010',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '10',
                m: '2',
                totalWinSum: '20',
              },
            },
            {
              at: 'goldenAppleBooster',
              data: {
                boosterPos: '2',
                i: '14',
                s: '3',
                oldS: '9',
                newS: '12',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '2',
                newM: '3',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['34', '130', '142'],
          grid: '++.*++,+*+/',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)65G58',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['11', '83', '17'],
          grid: '++++*,.-,..',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)67H65',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['104', '5', '123'],
          grid: '+++/-,*-/*,',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)675>?',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['120', '112', '128'],
          grid: '++-,+++//,-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)67>56',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['55', '45', '56'],
          grid: '+++..+*+/**',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)8?>56',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['68', '129', '95'],
          grid: '+++**-.-.,+',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)7?6>8',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['87', '131', '17'],
          grid: '++/,*,+-+..',
        },
      },
      {
        et: 2,
        etn: 'feature_exit',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {},
      },
      {
        et: 2,
        etn: 'pick',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'np_totalBonusWin',
              data: {
                w: '120',
              },
            },
          ],
          choice: 'double_or_nothing',
        },
      },
      {
        et: 2,
        etn: 'don_result',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '120',
        wc: '0',
        awa: '120',
        awc: '0',
        c: {
          actions: [
            {
              at: 'payout',
              data: {
                winAmount: '120',
              },
            },
          ],
        },
      },
    ],
  },
  'FS-AllBonuses_BW': {
    sequenceID: 'FS-AllBonuses_BW',
    tags: ['', 'wa_22140', 'awa_22140'],
    dataEvent: [
      {
        et: 2,
        etn: 'reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)85F>?',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '0',
                symbol: '12',
                mask: '101010000',
                count: '3',
              },
            },
            {
              at: 'bonusfeaturewon',
              data: {
                bfw: 'fs',
                bfc: '9',
              },
            },
          ],
          reelSet: 'default',
          stops: ['32', '4', '20'],
          grid: '++4,4*4+/*-',
        },
      },
      {
        et: 2,
        etn: 'feature_enter',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          bonusFeatureWon: 'fs',
          bonusFeatureCount: '9',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)>F85?',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['23', '16', '128'],
          grid: '++*.),.)+,-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)G686F',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '10',
                symbol: '1',
                mask: '101010000',
                count: '3',
              },
            },
            {
              at: 'blackholeBooster',
              data: {
                p: '2',
                i: '16',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '0',
                i: '31',
                rarity: 'silver',
                m: '10',
                oldGlobalM: '1',
                newGlobalM: '11',
              },
            },
            {
              at: 'goldenAppleBooster',
              data: {
                boosterPos: '1',
                i: '14',
                s: '3',
                oldS: '9',
                newS: '12',
              },
            },
            {
              at: 'goldenAppleBooster',
              data: {
                boosterPos: '3',
                i: '14',
                s: '3',
                oldS: '12',
                newS: '15',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '4',
                i: '30',
                rarity: 'bronze',
                m: '5',
                oldGlobalM: '11',
                newGlobalM: '16',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '16',
                newM: '17',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['80', '125', '82'],
          grid: '++)*)*)/+-*',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)>5F?8',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '10',
                symbol: '1',
                mask: '100010001',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '160',
                m: '17',
                totalWinSum: '170',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '2',
                i: '30',
                rarity: 'bronze',
                m: '5',
                oldGlobalM: '17',
                newGlobalM: '22',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '22',
                newM: '23',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['76', '64', '114'],
          grid: '++).//))-))',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)=>5?8',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['86', '6', '30'],
          grid: '++-*-/*/,,/',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)=H?75',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['139', '142', '131'],
          grid: '+++,.*.++-)',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)6F568',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['26', '87', '54'],
          grid: '++-**//.,/)',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)76F>=',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '6',
                mask: '100010001',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '2200',
                m: '23',
                totalWinSum: '2300',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '2',
                i: '30',
                rarity: 'bronze',
                m: '5',
                oldGlobalM: '23',
                newGlobalM: '28',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '28',
                newM: '29',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['96', '25', '97'],
          grid: '++.,)/./-..',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)G76>=',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['54', '119', '77'],
          grid: '++/.*+.))//',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)>?77=',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '10',
                symbol: '1',
                mask: '100010001',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '280',
                m: '29',
                totalWinSum: '290',
              },
            },
            {
              at: 'maxWinWheelBooster',
              data: {
                boosterPos: '2',
                wheelResult: {
                  at: 'wheel',
                  data: {
                    result: {
                      value: '5',
                    },
                    stop: '0',
                    name: 'wheel_bad',
                  },
                },
              },
            },
            {
              at: 'wheelWin',
              data: {
                winAmount: '500',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '29',
                newM: '30',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['76', '55', '136'],
          grid: '++),+/)--.)',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)H>?7=',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '50',
                symbol: '5',
                mask: '100010001',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '1450',
                m: '30',
                totalWinSum: '1500',
              },
            },
            {
              at: 'lowRemoveBooster',
              data: {
                boosterPos: '2',
                i: '23',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '30',
                newM: '31',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['98', '57', '78'],
          grid: '++-.)--/.,-',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)6H>7=',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '6',
                mask: '101010000',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '3000',
                m: '31',
                totalWinSum: '3100',
              },
            },
            {
              at: 'lowRemoveBooster',
              data: {
                boosterPos: '2',
                i: '22',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '31',
                newM: '32',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['1', '63', '37'],
          grid: '++.).)./*))',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)F6H7=',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['99', '64', '8'],
          grid: '++-...))))/',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)5FHH8',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['77', '47', '60'],
          grid: '++/.)-,-/)-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)7G8HH',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['120', '23', '98'],
          grid: '++-,/,,./,)',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)G6575',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '7',
                mask: '000010101',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '3100',
                m: '32',
                totalWinSum: '3200',
              },
            },
            {
              at: 'blankBooster',
              data: {
                boosterPos: '2',
                i: '13',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '32',
                newM: '33',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['46', '1', '77'],
          grid: '++./.,/)/,/',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)HG675',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['12', '27', '89'],
          grid: '++,..).)),-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)6=57H',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['102', '18', '53'],
          grid: '++,,)/,/)).',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)F7HG7',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['123', '21', '41'],
          grid: '++).-/,/-,)',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)675G6',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['141', '30', '29'],
          grid: '++//.),-../',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)G5HH5',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['65', '64', '144'],
          grid: '++/./))..).',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)58=HH',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['117', '77', '127'],
          grid: '++..//-),.)',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)=7FGG',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['134', '134', '102'],
          grid: '++/.,,./,,)',
        },
      },
      {
        et: 2,
        etn: 'feature_exit',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {},
      },
      {
        et: 2,
        etn: 'pick',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'np_totalBonusWin',
              data: {
                w: '11070',
              },
            },
          ],
          choice: 'double_or_nothing',
        },
      },
      {
        et: 2,
        etn: 'don_result',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '22140',
        wc: '0',
        awa: '22140',
        awc: '0',
        c: {
          actions: [
            {
              at: 'payout',
              data: {
                winAmount: '22140',
              },
            },
          ],
        },
      },
    ],
  },
  'FS- SmallGambleWon': {
    sequenceID: 'FS- SmallGambleWon',
    tags: ['', 'wa_4800', 'awa_4800'],
    dataEvent: [
      {
        et: 2,
        etn: 'reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)657H=',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '0',
                symbol: '12',
                mask: '100011000',
                count: '3',
              },
            },
            {
              at: 'bonusfeaturewon',
              data: {
                bfw: 'fs',
                bfc: '9',
              },
            },
          ],
          reelSet: 'default',
          stops: ['29', '35', '68'],
          grid: '++4*-.44++)',
        },
      },
      {
        et: 2,
        etn: 'feature_enter',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          bonusFeatureWon: 'fs',
          bonusFeatureCount: '9',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)?=FH>',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['48', '77', '51'],
          grid: '++/.---/)+)',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)F6H55',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '50',
                symbol: '5',
                mask: '000111000',
                count: '3',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '50',
                symbol: '5',
                mask: '101010000',
                count: '3',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '50',
                symbol: '5',
                mask: '100010001',
                count: '3',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '2',
                i: '32',
                rarity: 'gold',
                m: '25',
                oldGlobalM: '1',
                newGlobalM: '26',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '3',
                oldM: '26',
                newM: '29',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['98', '115', '111'],
          grid: '++-.----.,-',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)5F655',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '50',
                symbol: '5',
                mask: '111000000',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '1400',
                m: '29',
                totalWinSum: '1450',
              },
            },
            {
              at: 'goldenAppleBooster',
              data: {
                boosterPos: '2',
                i: '14',
                s: '3',
                oldS: '9',
                newS: '12',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '29',
                newM: '30',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['120', '58', '120'],
          grid: '++---+,+/.,',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)85F55',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['33', '124', '81'],
          grid: '++,/+.*)+)/',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)55?H=',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['54', '133', '11'],
          grid: '++/.)+.-)*+',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)85?GG',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['53', '102', '110'],
          grid: '+++/)/.-+/-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)F5G85',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['112', '48', '38'],
          grid: '++),/*))./*',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)8F>6H',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['32', '0', '85'],
          grid: '++//-,*-.+*',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)5G7?6',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '10',
                symbol: '1',
                mask: '010101000',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '290',
                m: '30',
                totalWinSum: '300',
              },
            },
            {
              at: 'maxWinWheelBooster',
              data: {
                boosterPos: '2',
                wheelResult: {
                  at: 'wheel',
                  data: {
                    result: {
                      value: '5',
                    },
                    stop: '0',
                    name: 'wheel_bad',
                  },
                },
              },
            },
            {
              at: 'wheelWin',
              data: {
                winAmount: '500',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '30',
                newM: '31',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['49', '126', '103'],
          grid: '++-)/)-),.+',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)85G?6',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['102', '112', '75'],
          grid: '++,,)/+.+)*',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)G=5?7',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['22', '148', '134'],
          grid: '++.*-*/+,*+',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)H5=87',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['66', '145', '78'],
          grid: '++),).//+/-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)76855',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['83', '27', '41'],
          grid: '++-.-)*++,+',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)8>G7F',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['129', '66', '7'],
          grid: '+++))/,*,*+',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)8F5?F',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['106', '144', '69'],
          grid: '++/--*,))/)',
        },
      },
      {
        et: 2,
        etn: 'feature_exit',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {},
      },
      {
        et: 2,
        etn: 'pick',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'np_totalBonusWin',
              data: {
                w: '2400',
              },
            },
          ],
          choice: 'double_or_nothing',
        },
      },
      {
        et: 2,
        etn: 'don_result',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '4800',
        wc: '0',
        awa: '4800',
        awc: '0',
        c: {
          actions: [
            {
              at: 'payout',
              data: {
                winAmount: '4800',
              },
            },
          ],
        },
      },
    ],
  },
  'FS-MegaWin': {
    sequenceID: 'FS-MegaWin',
    tags: ['', 'wa_165360', 'awa_165480'],
    dataEvent: [
      {
        et: 2,
        etn: 'reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '100',
        wc: '0',
        awa: '100',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)=G5H5',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '7',
                mask: '000000111',
                count: '3',
              },
            },
            {
              at: 'blankBooster',
              data: {
                boosterPos: '2',
                i: '13',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '1',
                newM: '2',
              },
            },
            {
              at: 'collectScatters',
              data: {
                h: '001110000',
                v: '3',
                oldCount: '0',
                newCount: '3',
              },
            },
          ],
          reelSet: 'default',
          stops: ['53', '120', '8'],
          grid: '++).444+///',
        },
      },
      {
        et: 2,
        etn: 'respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '20',
        wc: '0',
        awa: '120',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)8=GH5',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '10',
                symbol: '2',
                mask: '010101000',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '10',
                m: '2',
                totalWinSum: '20',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '2',
                i: '31',
                rarity: 'silver',
                m: '10',
                oldGlobalM: '2',
                newGlobalM: '12',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '12',
                newM: '13',
              },
            },
          ],
          reelSet: 'default',
          stops: ['97', '7', '57'],
          grid: '++/*+*,**.*',
        },
      },
      {
        et: 2,
        etn: 'respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '120',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)78=H5',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '0',
                symbol: '12',
                mask: '000000000',
                count: '3',
              },
            },
            {
              at: 'bonusfeaturewon',
              data: {
                bfw: 'fs',
                bfc: '9',
              },
            },
          ],
          reelSet: 'default',
          stops: ['90', '83', '121'],
          grid: '++-++..,))-',
        },
      },
      {
        et: 2,
        etn: 'feature_enter',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '120',
        awc: '0',
        c: {
          bonusFeatureWon: 'fs',
          bonusFeatureCount: '9',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '120',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)F7578',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['35', '3', '71'],
          grid: '+++,)*,/,/-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '120',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)=5?G7',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '10',
                symbol: '3',
                mask: '100010001',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '120',
                m: '13',
                totalWinSum: '130',
              },
            },
            {
              at: 'lowRemoveBooster',
              data: {
                boosterPos: '2',
                i: '23',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '13',
                newM: '14',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['141', '90', '2'],
          grid: '+++),)+-.*+',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '120',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)7=5G7',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['77', '80', '21'],
          grid: '++/**-,-/.-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '120',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)58GG7',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['42', '128', '96'],
          grid: '++..-.*),)/',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '120',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)68=G7',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['72', '42', '40'],
          grid: '++-/*/--,/)',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '120',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)GF8F>',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['75', '15', '142'],
          grid: '++*.)).*/./',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '120',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)F55G5',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['116', '60', '12'],
          grid: '++).-.*//))',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '120',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)57=FG',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '7',
                mask: '000111000',
                count: '3',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '7',
                mask: '010101000',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '2600',
                m: '14',
                totalWinSum: '2800',
              },
            },
            {
              at: 'lowRemoveBooster',
              data: {
                boosterPos: '2',
                i: '21',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '2',
                oldM: '14',
                newM: '16',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['76', '146', '23'],
          grid: '++)/-///-**',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '120',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)657FG',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['74', '103', '111'],
          grid: '++,.-*/-/*-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '120',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)678>G',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '50',
                symbol: '5',
                mask: '000000111',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '750',
                m: '16',
                totalWinSum: '800',
              },
            },
            {
              at: 'blackholeBooster',
              data: {
                p: '2',
                i: '16',
              },
            },
            {
              at: 'goldenAppleBooster',
              data: {
                boosterPos: '0',
                i: '14',
                s: '3',
                oldS: '9',
                newS: '12',
              },
            },
            {
              at: 'maxWinWheelBooster',
              data: {
                boosterPos: '1',
                wheelResult: {
                  at: 'wheel',
                  data: {
                    result: {
                      value: '250',
                    },
                    stop: '3',
                    name: 'wheel_bad',
                  },
                },
              },
            },
            {
              at: 'wheelWin',
              data: {
                winAmount: '25000',
              },
            },
            {
              at: 'lowRemoveBooster',
              data: {
                boosterPos: '3',
                i: '22',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '4',
                i: '31',
                rarity: 'silver',
                m: '10',
                oldGlobalM: '16',
                newGlobalM: '26',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '26',
                newM: '27',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['19', '128', '121'],
          grid: '++..-**,---',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '120',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)FGGH8',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '50',
                symbol: '5',
                mask: '000111000',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '1300',
                m: '27',
                totalWinSum: '1350',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '2',
                i: '31',
                rarity: 'silver',
                m: '10',
                oldGlobalM: '27',
                newGlobalM: '37',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '37',
                newM: '38',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['77', '137', '76'],
          grid: '++/..---/,-',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '120',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)5FGH8',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '7',
                mask: '000111000',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '3700',
                m: '38',
                totalWinSum: '3800',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '2',
                i: '31',
                rarity: 'silver',
                m: '10',
                oldGlobalM: '38',
                newGlobalM: '48',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '48',
                newM: '49',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['31', '6', '43'],
          grid: '++,,////,,-',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '120',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)G5FH8',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['9', '124', '10'],
          grid: '++.//,,.,,-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '120',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)G7GG7',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['43', '113', '30'],
          grid: '++.,-,,/../',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '120',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)FHGF8',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['24', '144', '29'],
          grid: '++,-..,--//',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '120',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)GG85F',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['139', '41', '145'],
          grid: '++,,.,/./-,',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '120',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)7HG68',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '6',
                mask: '111000000',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '4800',
                m: '49',
                totalWinSum: '4900',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '2',
                i: '31',
                rarity: 'silver',
                m: '10',
                oldGlobalM: '49',
                newGlobalM: '59',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '59',
                newM: '60',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['114', '93', '28'],
          grid: '++...-,.//-',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '120',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)57H68',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '7',
                mask: '000101010',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '5900',
                m: '60',
                totalWinSum: '6000',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '2',
                i: '32',
                rarity: 'gold',
                m: '25',
                oldGlobalM: '60',
                newGlobalM: '85',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '85',
                newM: '86',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['105', '54', '53'],
          grid: '++,,-/,///.',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '120',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)55768',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '50',
                symbol: '5',
                mask: '000000111',
                count: '3',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '7',
                mask: '101010000',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '12750',
                m: '86',
                totalWinSum: '12900',
              },
            },
            {
              at: 'maxWinWheelBooster',
              data: {
                boosterPos: '2',
                wheelResult: {
                  at: 'wheel',
                  data: {
                    result: {
                      value: '250',
                    },
                    stop: '3',
                    name: 'wheel_bad',
                  },
                },
              },
            },
            {
              at: 'wheelWin',
              data: {
                winAmount: '25000',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '2',
                oldM: '86',
                newM: '88',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['89', '128', '109'],
          grid: '++/./,/,---',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '120',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)65568',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['104', '65', '94'],
          grid: '++/.-,../,-',
        },
      },
      {
        et: 2,
        etn: 'feature_exit',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '120',
        awc: '0',
        c: {},
      },
      {
        et: 2,
        etn: 'pick',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '120',
        awc: '0',
        c: {
          actions: [
            {
              at: 'np_totalBonusWin',
              data: {
                w: '82680',
              },
            },
          ],
          choice: 'double_or_nothing',
        },
      },
      {
        et: 2,
        etn: 'don_result',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '165360',
        wc: '0',
        awa: '165480',
        awc: '0',
        c: {
          actions: [
            {
              at: 'payout',
              data: {
                winAmount: '165360',
              },
            },
          ],
        },
      },
    ],
  },
  'Bonus-Infero': {
    sequenceID: 'Bonus-Infero',
    tags: [],
    dataEvent: [
      {
        et: 2,
        etn: 'reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)G>65=',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '0',
                symbol: '12',
                mask: '110001000',
                count: '3',
              },
            },
            {
              at: 'bonusfeaturewon',
              data: {
                bfw: 'fs_2',
                bfc: '9',
              },
            },
          ],
          reelSet: 'default',
          stops: ['0', '0', '0'],
          grid: '++44..*4,*.',
        },
      },
      {
        et: 2,
        etn: 'feature_enter',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          bonusFeatureWon: 'fs_2',
          bonusFeatureCount: '9',
        },
      },
      {
        et: 2,
        etn: 'fs_2_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)=G876',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['107', '108', '79'],
          grid: '++*./).-/*+',
        },
      },
      {
        et: 2,
        etn: 'fs_2_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)8>GGG',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['89', '50', '65'],
          grid: '+++//+/.-/)',
        },
      },
      {
        et: 2,
        etn: 'fs_2_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)F7HG?',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '6',
                mask: '000101010',
                count: '3',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '2',
                i: '32',
                rarity: 'gold',
                m: '25',
                oldGlobalM: '1',
                newGlobalM: '26',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '26',
                newM: '27',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['15', '131', '54'],
          grid: '++,,*.+.*.)',
        },
      },
      {
        et: 2,
        etn: 'fs_2_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)>F7G?',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['94', '98', '16'],
          grid: '++,.)*,*..-',
        },
      },
      {
        et: 2,
        etn: 'fs_2_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)=85?6',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['56', '24', '78'],
          grid: '++),)),/,.-',
        },
      },
      {
        et: 2,
        etn: 'fs_2_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)5578F',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['36', '89', '55'],
          grid: '++*/.,))/++',
        },
      },
      {
        et: 2,
        etn: 'fs_2_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)HGG=H',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['88', '80', '95'],
          grid: '++,**+,-+.)',
        },
      },
      {
        et: 2,
        etn: 'fs_2_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)86>FG',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '10',
                symbol: '2',
                mask: '101010000',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '260',
                m: '27',
                totalWinSum: '270',
              },
            },
            {
              at: 'lowRemoveBooster',
              data: {
                boosterPos: '2',
                i: '22',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '27',
                newM: '28',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['20', '140', '139'],
          grid: '++*,*-*+.,+',
        },
      },
      {
        et: 2,
        etn: 'fs_2_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)=86FG',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['74', '65', '121'],
          grid: '++,)+/),),-',
        },
      },
      {
        et: 2,
        etn: 'fs_2_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)H=787',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['143', '114', '120'],
          grid: '++.)-..+/-,',
        },
      },
      {
        et: 2,
        etn: 'fs_2_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)=8675',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['27', '21', '75'],
          grid: '++/.),,./,-',
        },
      },
      {
        et: 2,
        etn: 'feature_exit',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {},
      },
      {
        et: 2,
        etn: 'pick',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'np_totalBonusWin',
              data: {
                w: '370',
              },
            },
          ],
          choice: 'double_or_nothing',
        },
      },
      {
        et: 2,
        etn: 'don_result',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {},
      },
    ],
  },
  'FS-MaxWheelDuringDay': {
    sequenceID: 'FS-MaxWheelDuringDay',
    tags: ['', 'wa_150', 'awa_1260'],
    dataEvent: [
      {
        et: 2,
        etn: 'reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '1110',
        wc: '0',
        awa: '1110',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)=G7GF',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '10',
                symbol: '2',
                mask: '101010000',
                count: '3',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '6',
                mask: '010101000',
                count: '3',
              },
            },
            {
              at: 'maxWinWheelBooster',
              data: {
                boosterPos: '2',
                wheelResult: {
                  at: 'wheel',
                  data: {
                    result: {
                      value: '10',
                    },
                    stop: '2',
                    name: 'wheel_bad',
                  },
                },
              },
            },
            {
              at: 'wheelWin',
              data: {
                winAmount: '1000',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '2',
                oldM: '1',
                newM: '3',
              },
            },
            {
              at: 'collectScatters',
              data: {
                h: '000000111',
                v: '3',
                oldCount: '0',
                newCount: '3',
              },
            },
          ],
          reelSet: 'default',
          stops: ['86', '86', '87'],
          grid: '++*.*.*.444',
        },
      },
      {
        et: 2,
        etn: 'respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1110',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)H=GGF',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '0',
                symbol: '12',
                mask: '000000000',
                count: '3',
              },
            },
            {
              at: 'bonusfeaturewon',
              data: {
                bfw: 'fs',
                bfc: '9',
              },
            },
          ],
          reelSet: 'default',
          stops: ['75', '34', '28'],
          grid: '++//.)*+*)-',
        },
      },
      {
        et: 2,
        etn: 'feature_enter',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1110',
        awc: '0',
        c: {
          bonusFeatureWon: 'fs',
          bonusFeatureCount: '9',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1110',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)G7F5?',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['90', '147', '76'],
          grid: '+++/.-**./)',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1110',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)H6=?F',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['141', '146', '129'],
          grid: '+++/))/-.*.',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1110',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)8=>6?',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '50',
                symbol: '4',
                mask: '010101000',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '100',
                m: '3',
                totalWinSum: '150',
              },
            },
            {
              at: 'lowRemoveBooster',
              data: {
                boosterPos: '2',
                i: '22',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '3',
                newM: '4',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['73', '107', '1'],
          grid: '++/,,,.,*.-',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1110',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)78=6?',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['107', '67', '60'],
          grid: '++/,+))-/+-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1110',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)FF85G',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['108', '88', '109'],
          grid: '++)////).)-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1110',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)H8GF7',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['61', '61', '117'],
          grid: '++/../))-+)',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1110',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)HHF7=',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['147', '64', '25'],
          grid: '++..-.)/.).',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1110',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)5?767',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['60', '94', '24'],
          grid: '++,,//+-/.-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1110',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)?8HG7',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['130', '25', '105'],
          grid: '++/,+,.-+.-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1110',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)H?H=G',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['44', '17', '85'],
          grid: '++,.-+,-+,/',
        },
      },
      {
        et: 2,
        etn: 'feature_exit',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1110',
        awc: '0',
        c: {},
      },
      {
        et: 2,
        etn: 'pick',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1110',
        awc: '0',
        c: {
          actions: [
            {
              at: 'np_totalBonusWin',
              data: {
                w: '150',
              },
            },
          ],
          choice: 'double_or_nothing',
        },
      },
      {
        et: 2,
        etn: 'don_result',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '150',
        wc: '0',
        awa: '1260',
        awc: '0',
        c: {
          actions: [
            {
              at: 'payout',
              data: {
                winAmount: '150',
              },
            },
          ],
        },
      },
    ],
  },
  'PreviousFS-Win+FsWin': {
    sequenceID: 'PreviousFS-Win+FsWin',
    tags: ['', 'wa_30', 'awa_50'],
    dataEvent: [
      {
        et: 2,
        etn: 'reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '20',
        wc: '0',
        awa: '20',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)586?6',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '10',
                symbol: '3',
                mask: '101010000',
                count: '3',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '10',
                symbol: '3',
                mask: '100010001',
                count: '3',
              },
            },
            {
              at: 'goldenAppleBooster',
              data: {
                boosterPos: '2',
                i: '14',
                s: '3',
                oldS: '-1',
                newS: '2',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '2',
                oldM: '1',
                newM: '3',
              },
            },
            {
              at: 'collectScatters',
              data: {
                h: '000001110',
                v: '3',
                oldCount: '0',
                newCount: '3',
              },
            },
          ],
          reelSet: 'default',
          stops: ['95', '113', '142'],
          grid: '+++,+,+444+',
        },
      },
      {
        et: 2,
        etn: 'respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '20',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)F58?6',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '0',
                symbol: '12',
                mask: '000000000',
                count: '3',
              },
            },
            {
              at: 'bonusfeaturewon',
              data: {
                bfw: 'fs',
                bfc: '9',
              },
            },
          ],
          reelSet: 'default',
          stops: ['56', '46', '13'],
          grid: '++**+**+/,+',
        },
      },
      {
        et: 2,
        etn: 'feature_enter',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '20',
        awc: '0',
        c: {
          bonusFeatureWon: 'fs',
          bonusFeatureCount: '9',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '20',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)6H7H=',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['64', '40', '16'],
          grid: '++.+)/,*)/-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '20',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)6H87>',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['59', '16', '79'],
          grid: '++/./*.-*,+',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '20',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)5H=7>',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['75', '55', '65'],
          grid: '++*,/))./.)',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '20',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)7>=8F',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['16', '47', '8'],
          grid: '++.***,+,)/',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '20',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)F>=6G',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['52', '71', '117'],
          grid: '++)..+,*/,*',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '20',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)76>=H',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '10',
                symbol: '1',
                mask: '111000000',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '20',
                m: '3',
                totalWinSum: '30',
              },
            },
            {
              at: 'lowRemoveBooster',
              data: {
                boosterPos: '2',
                i: '22',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '3',
                newM: '4',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['123', '36', '128'],
          grid: '++)))++)-.-',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '20',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)H76=H',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['63', '69', '69'],
          grid: '++-+-./)/.)',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '20',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)687=?',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['124', '118', '35'],
          grid: '+++/--..,.+',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '20',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)HH?6=',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['99', '102', '42'],
          grid: '++-/+..+)//',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '20',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)?5F7H',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['26', '34', '141'],
          grid: '++-/+/.+,)+',
        },
      },
      {
        et: 2,
        etn: 'feature_exit',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '20',
        awc: '0',
        c: {},
      },
      {
        et: 2,
        etn: 'pick',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '20',
        awc: '0',
        c: {
          actions: [
            {
              at: 'np_totalBonusWin',
              data: {
                w: '30',
              },
            },
          ],
          choice: 'double_or_nothing',
        },
      },
      {
        et: 2,
        etn: 'don_result',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '30',
        wc: '0',
        awa: '50',
        awc: '0',
        c: {
          actions: [
            {
              at: 'payout',
              data: {
                winAmount: '30',
              },
            },
          ],
        },
      },
    ],
  },
  'PreviousFS-BH+GA': {
    sequenceID: 'PreviousFS-BH+GA',
    tags: [],
    dataEvent: [
      {
        et: 2,
        etn: 'reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '20',
        wc: '0',
        awa: '20',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)>8?6=',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '10',
                symbol: '2',
                mask: '000111000',
                count: '3',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '10',
                symbol: '2',
                mask: '101010000',
                count: '3',
              },
            },
            {
              at: 'lowRemoveBooster',
              data: {
                boosterPos: '2',
                i: '23',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '2',
                oldM: '1',
                newM: '3',
              },
            },
            {
              at: 'collectScatters',
              data: {
                h: '010000101',
                v: '3',
                oldCount: '0',
                newCount: '3',
              },
            },
          ],
          reelSet: 'default',
          stops: ['32', '100', '25'],
          grid: '++*4****4/4',
        },
      },
      {
        et: 2,
        etn: 'respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '360',
        wc: '0',
        awa: '380',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)F>86=',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '6',
                mask: '111000000',
                count: '3',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '10',
                symbol: '1',
                mask: '000000111',
                count: '3',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '10',
                symbol: '1',
                mask: '000010101',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '240',
                m: '3',
                totalWinSum: '360',
              },
            },
            {
              at: 'blackholeBooster',
              data: {
                p: '2',
                i: '16',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '0',
                i: '30',
                rarity: 'bronze',
                m: '5',
                oldGlobalM: '3',
                newGlobalM: '8',
              },
            },
            {
              at: 'lowRemoveBooster',
              data: {
                boosterPos: '1',
                i: '22',
              },
            },
            {
              at: 'goldenAppleBooster',
              data: {
                boosterPos: '3',
                i: '14',
                s: '3',
                oldS: '-1',
                newS: '2',
              },
            },
            {
              at: 'lowRemoveBooster',
              data: {
                boosterPos: '4',
                i: '21',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '3',
                oldM: '8',
                newM: '11',
              },
            },
          ],
          reelSet: 'default',
          stops: ['105', '64', '132'],
          grid: '++...-)-)))',
        },
      },
      {
        et: 2,
        etn: 'respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '380',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)6F7F8',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '0',
                symbol: '12',
                mask: '000000000',
                count: '3',
              },
            },
            {
              at: 'bonusfeaturewon',
              data: {
                bfw: 'fs',
                bfc: '9',
              },
            },
          ],
          reelSet: 'default',
          stops: ['31', '70', '54'],
          grid: '++//-,...,/',
        },
      },
      {
        et: 2,
        etn: 'feature_enter',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '380',
        awc: '0',
        c: {
          bonusFeatureWon: 'fs',
          bonusFeatureCount: '9',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '380',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)8H565',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '7',
                mask: '000010101',
                count: '3',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '7',
                mask: '100010001',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '2000',
                m: '11',
                totalWinSum: '2200',
              },
            },
            {
              at: 'blankBooster',
              data: {
                boosterPos: '2',
                i: '13',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '2',
                oldM: '11',
                newM: '13',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['57', '41', '142'],
          grid: '++/,-,/-/-/',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '380',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)68H65',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '6',
                mask: '000000111',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '1200',
                m: '13',
                totalWinSum: '1300',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '2',
                i: '32',
                rarity: 'gold',
                m: '25',
                oldGlobalM: '13',
                newGlobalM: '38',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '38',
                newM: '39',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['68', '111', '144'],
          grid: '++.,/-,....',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '380',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)G6865',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['57', '39', '46'],
          grid: '++/,-,.-/,/',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '380',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)FGH58',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '50',
                symbol: '4',
                mask: '100010001',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '1900',
                m: '39',
                totalWinSum: '1950',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '2',
                i: '32',
                rarity: 'gold',
                m: '25',
                oldGlobalM: '39',
                newGlobalM: '64',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '64',
                newM: '65',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['39', '5', '106'],
          grid: '++,/-,,-/,,',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '380',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)GFG58',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['2', '89', '1'],
          grid: '++./,..,,/-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '380',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)7H6G6',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '50',
                symbol: '4',
                mask: '000000111',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '3200',
                m: '65',
                totalWinSum: '3250',
              },
            },
            {
              at: 'goldenAppleBooster',
              data: {
                boosterPos: '2',
                i: '14',
                s: '3',
                oldS: '9',
                newS: '12',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '65',
                newM: '66',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['10', '39', '145'],
          grid: '++,,.,..,,,',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '380',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)67HG6',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['105', '148', '28'],
          grid: '++,/.//.//-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '380',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)8GFF5',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['81', '105', '134'],
          grid: '++-/-/,--,.',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '380',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)86FFF',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['35', '120', '42'],
          grid: '++,././-,,/',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '380',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)H5F66',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['43', '94', '130'],
          grid: '++.,-,/.../',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '380',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)57778',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['37', '2', '50'],
          grid: '++,/-/,-.,/',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '380',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)8F6HH',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '6',
                mask: '111000000',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '6500',
                m: '66',
                totalWinSum: '6600',
              },
            },
            {
              at: 'goldenAppleBooster',
              data: {
                boosterPos: '2',
                i: '14',
                s: '3',
                oldS: '12',
                newS: '15',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '66',
                newM: '67',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['6', '135', '60'],
          grid: '++...,,-,.-',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '380',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)68FHH',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['16', '60', '9'],
          grid: '++..-,-/,,.',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '380',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)H6G7H',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['101', '126', '126'],
          grid: '++./-,-//.-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '380',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)75FGF',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['119', '117', '134'],
          grid: '++,,--/-/..',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '380',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)5756G',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['3', '72', '120'],
          grid: '++.,-,,...,',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '380',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)H668H',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['55', '97', '14'],
          grid: '++--.,.//,-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '380',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)55GFG',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['49', '139', '140'],
          grid: '++-../,-,--',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '380',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)655H7',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['110', '22', '7'],
          grid: '++.,,/,-/,.',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '380',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)FHGGH',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['124', '40', '124'],
          grid: '++/,--,,,/-',
        },
      },
      {
        et: 2,
        etn: 'feature_exit',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '380',
        awc: '0',
        c: {},
      },
      {
        et: 2,
        etn: 'pick',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '380',
        awc: '0',
        c: {
          actions: [
            {
              at: 'np_totalBonusWin',
              data: {
                w: '15300',
              },
            },
          ],
          choice: 'double_or_nothing',
        },
      },
      {
        et: 2,
        etn: 'don_result',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '380',
        awc: '0',
        c: {},
      },
    ],
  },
  'PreviousFS-BH+MW_DoubleMW': {
    sequenceID: 'PreviousFS-BH+MW_DoubleMW',
    tags: [],
    dataEvent: [
      {
        et: 2,
        etn: 'reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '1010',
        wc: '0',
        awa: '1010',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)=H8G7',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '10',
                symbol: '2',
                mask: '101010000',
                count: '3',
              },
            },
            {
              at: 'blackholeBooster',
              data: {
                p: '2',
                i: '16',
              },
            },
            {
              at: 'lowRemoveBooster',
              data: {
                boosterPos: '0',
                i: '21',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '1',
                i: '32',
                rarity: 'gold',
                m: '25',
                oldGlobalM: '1',
                newGlobalM: '26',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '3',
                i: '31',
                rarity: 'silver',
                m: '10',
                oldGlobalM: '26',
                newGlobalM: '36',
              },
            },
            {
              at: 'maxWinWheelBooster',
              data: {
                boosterPos: '4',
                wheelResult: {
                  at: 'wheel',
                  data: {
                    result: {
                      value: '10',
                    },
                    stop: '2',
                    name: 'wheel_bad',
                  },
                },
              },
            },
            {
              at: 'wheelWin',
              data: {
                winAmount: '1000',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '36',
                newM: '37',
              },
            },
            {
              at: 'collectScatters',
              data: {
                h: '000000111',
                v: '3',
                oldCount: '0',
                newCount: '3',
              },
            },
          ],
          reelSet: 'default',
          stops: ['104', '86', '17'],
          grid: '++*.*.*-444',
        },
      },
      {
        et: 2,
        etn: 'respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1010',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)H>H58',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '0',
                symbol: '12',
                mask: '000000000',
                count: '3',
              },
            },
            {
              at: 'bonusfeaturewon',
              data: {
                bfw: 'fs',
                bfc: '9',
              },
            },
          ],
          reelSet: 'default',
          stops: ['109', '11', '100'],
          grid: '++/-.,,*-/,',
        },
      },
      {
        et: 2,
        etn: 'feature_enter',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1010',
        awc: '0',
        c: {
          bonusFeatureWon: 'fs',
          bonusFeatureCount: '9',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1010',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)6?FHH',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['144', '97', '108'],
          grid: '++.-,/./*,-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1010',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)5HF8F',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '6',
                mask: '000111000',
                count: '3',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '6',
                mask: '010101000',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '7200',
                m: '37',
                totalWinSum: '7400',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '2',
                i: '30',
                rarity: 'bronze',
                m: '5',
                oldGlobalM: '37',
                newGlobalM: '42',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '2',
                oldM: '42',
                newM: '44',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['146', '32', '35'],
          grid: '++*.-..../+',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1010',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)?5H8F',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['12', '27', '135'],
          grid: '++,.+,*++,-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1010',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)F7HH7',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['144', '3', '81'],
          grid: '++.,+/,-*//',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1010',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)8FHH?',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['5', '29', '133'],
          grid: '++*,+./-,*+',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1010',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)>7676',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['118', '48', '108'],
          grid: '++/,,,*/-/-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1010',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)8>657',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['7', '83', '78'],
          grid: '++,+*,./..-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1010',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)6>H5?',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['130', '105', '51'],
          grid: '++/*-,,/+,+',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1010',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)7856>',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '6',
                mask: '000000111',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '4300',
                m: '44',
                totalWinSum: '4400',
              },
            },
            {
              at: 'blankBooster',
              data: {
                boosterPos: '2',
                i: '13',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '44',
                newM: '45',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['41', '74', '17'],
          grid: '+++**.,-...',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1010',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)7786>',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '50',
                symbol: '4',
                mask: '000111000',
                count: '3',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '50',
                symbol: '4',
                mask: '010101000',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '4400',
                m: '45',
                totalWinSum: '4500',
              },
            },
            {
              at: 'blackholeBooster',
              data: {
                p: '2',
                i: '16',
              },
            },
            {
              at: 'maxWinWheelBooster',
              data: {
                boosterPos: '0',
                wheelResult: {
                  at: 'wheel',
                  data: {
                    result: {
                      value: '5',
                    },
                    stop: '0',
                    name: 'wheel_bad',
                  },
                },
              },
            },
            {
              at: 'wheelWin',
              data: {
                winAmount: '500',
              },
            },
            {
              at: 'maxWinWheelBooster',
              data: {
                boosterPos: '1',
                wheelResult: {
                  at: 'wheel',
                  data: {
                    result: {
                      value: '200',
                    },
                    stop: '7',
                    name: 'wheel_bad',
                  },
                },
              },
            },
            {
              at: 'wheelWin',
              data: {
                winAmount: '20000',
              },
            },
            {
              at: 'goldenAppleBooster',
              data: {
                boosterPos: '3',
                i: '14',
                s: '3',
                oldS: '9',
                newS: '12',
              },
            },
            {
              at: 'lowRemoveBooster',
              data: {
                boosterPos: '4',
                i: '22',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '2',
                oldM: '45',
                newM: '47',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['118', '18', '107'],
          grid: '++/,-,,,-./',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1010',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)F66F8',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['111', '111', '145'],
          grid: '++/,./,..+,',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1010',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)GFH8G',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['106', '91', '23'],
          grid: '++/+-+//,.-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1010',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)?6758',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['68', '19', '35'],
          grid: '+++,--,...+',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1010',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)H6H7?',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '6',
                mask: '111000000',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '4600',
                m: '47',
                totalWinSum: '4700',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '2',
                i: '32',
                rarity: 'gold',
                m: '25',
                oldGlobalM: '47',
                newGlobalM: '72',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '72',
                newM: '73',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['100', '135', '78'],
          grid: '++...-,/,.-',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1010',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)5H67?',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['73', '55', '134'],
          grid: '++/,-,,++.+',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1010',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)6H656',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['133', '47', '92'],
          grid: '+++/.+,+,.+',
        },
      },
      {
        et: 2,
        etn: 'feature_exit',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1010',
        awc: '0',
        c: {},
      },
      {
        et: 2,
        etn: 'pick',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1010',
        awc: '0',
        c: {
          actions: [
            {
              at: 'np_totalBonusWin',
              data: {
                w: '41500',
              },
            },
          ],
          choice: 'double_or_nothing',
        },
      },
      {
        et: 2,
        etn: 'don_result',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '1010',
        awc: '0',
        c: {},
      },
    ],
  },
  'buggy scenario': {
    sequenceID: 'buggy scenario',
    tags: [],
    dataEvent: [
      {
        et: 2,
        etn: 'reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '50',
        wc: '0',
        awa: '50',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)77?86',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '50',
                symbol: '5',
                mask: '010101000',
                count: '3',
              },
            },
            {
              at: 'lowRemoveBooster',
              data: {
                boosterPos: '2',
                i: '23',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '1',
                newM: '2',
              },
            },
            {
              at: 'collectScatters',
              data: {
                h: '100010001',
                v: '3',
                oldCount: '0',
                newCount: '3',
              },
            },
          ],
          reelSet: 'default',
          stops: ['105', '133', '134'],
          grid: '++4-)-4-)/4',
        },
      },
      {
        et: 2,
        etn: 'respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '1200',
        wc: '0',
        awa: '1250',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)H7786',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '6',
                mask: '000010101',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '100',
                m: '2',
                totalWinSum: '200',
              },
            },
            {
              at: 'maxWinWheelBooster',
              data: {
                boosterPos: '2',
                wheelResult: {
                  at: 'wheel',
                  data: {
                    result: {
                      value: '10',
                    },
                    stop: '2',
                    name: 'wheel_bad',
                  },
                },
              },
            },
            {
              at: 'wheelWin',
              data: {
                winAmount: '1000',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '2',
                newM: '3',
              },
            },
          ],
          reelSet: 'default',
          stops: ['99', '92', '145'],
          grid: '++**//...,.',
        },
      },
      {
        et: 2,
        etn: 'respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '5030',
        wc: '0',
        awa: '6280',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)6H786',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '10',
                symbol: '1',
                mask: '100010001',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '20',
                m: '3',
                totalWinSum: '30',
              },
            },
            {
              at: 'maxWinWheelBooster',
              data: {
                boosterPos: '2',
                wheelResult: {
                  at: 'wheel',
                  data: {
                    result: {
                      value: '50',
                    },
                    stop: '4',
                    name: 'wheel_bad',
                  },
                },
              },
            },
            {
              at: 'wheelWin',
              data: {
                winAmount: '5000',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '3',
                newM: '4',
              },
            },
          ],
          reelSet: 'default',
          stops: ['53', '127', '76'],
          grid: '++)-.,)*/,)',
        },
      },
      {
        et: 2,
        etn: 'respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '6280',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)G6H86',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '0',
                symbol: '12',
                mask: '000000000',
                count: '3',
              },
            },
            {
              at: 'bonusfeaturewon',
              data: {
                bfw: 'fs',
                bfc: '9',
              },
            },
          ],
          reelSet: 'default',
          stops: ['57', '88', '19'],
          grid: '++*/.//*-)-',
        },
      },
      {
        et: 2,
        etn: 'feature_enter',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '6280',
        awc: '0',
        c: {
          bonusFeatureWon: 'fs',
          bonusFeatureCount: '9',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '6280',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)HFGG=',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['130', '62', '123'],
          grid: '++/)-,*-,.)',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '6280',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)7F58G',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '50',
                symbol: '4',
                mask: '000000111',
                count: '3',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '50',
                symbol: '4',
                mask: '000010101',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '300',
                m: '4',
                totalWinSum: '400',
              },
            },
            {
              at: 'blankBooster',
              data: {
                boosterPos: '2',
                i: '13',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '2',
                oldM: '4',
                newM: '6',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['100', '121', '145'],
          grid: '++./.),.,,,',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '6280',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)57F8G',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['26', '10', '144'],
          grid: '++-)//-.,,.',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '6280',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)6>7FF',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['28', '46', '115'],
          grid: '++,*)/*)*,.',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '6280',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)G6=F6',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['16', '119', '12'],
          grid: '++..-*./,/)',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '6280',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)58767',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['66', '108', '51'],
          grid: '++).-..//*)',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '6280',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)5768G',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '10',
                symbol: '2',
                mask: '100010001',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '50',
                m: '6',
                totalWinSum: '60',
              },
            },
            {
              at: 'goldenAppleBooster',
              data: {
                boosterPos: '2',
                i: '14',
                s: '3',
                oldS: '9',
                newS: '12',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '6',
                newM: '7',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['82', '46', '52'],
          grid: '++**/-*)),*',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '6280',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)G578G',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['54', '136', '45'],
          grid: '++/,)).-)-/',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '6280',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)8F7=H',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['37', '113', '82'],
          grid: '++,,)/)/*.*',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '6280',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)77>6H',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['27', '106', '92'],
          grid: '++/,.,,)/.-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '6280',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)G=HHG',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '100',
                symbol: '6',
                mask: '100010001',
                count: '3',
              },
            },
            {
              at: 'totalWin',
              data: {
                winAmount: '600',
                m: '7',
                totalWinSum: '700',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '2',
                i: '32',
                rarity: 'gold',
                m: '25',
                oldGlobalM: '7',
                newGlobalM: '32',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '32',
                newM: '33',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['1', '75', '53'],
          grid: '++.))).**..',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '6280',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)>G=HG',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['1', '54', '0'],
          grid: '++.,.),,*),',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '6280',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)F5GGG',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['63', '23', '20'],
          grid: '++-,*.,./,-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '6280',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)6=G5F',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['133', '55', '118'],
          grid: '++,,**)*,.-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '6280',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)6=85>',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['128', '13', '139'],
          grid: '++,/**,-/.)',
        },
      },
      {
        et: 2,
        etn: 'feature_exit',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '6280',
        awc: '0',
        c: {},
      },
      {
        et: 2,
        etn: 'pick',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '6280',
        awc: '0',
        c: {
          actions: [
            {
              at: 'np_totalBonusWin',
              data: {
                w: '1160',
              },
            },
          ],
          choice: 'double_or_nothing',
        },
      },
      {
        et: 2,
        etn: 'don_result',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '2320',
        wc: '0',
        awa: '8600',
        awc: '0',
        c: {
          actions: [
            {
              at: 'payout',
              data: {
                winAmount: '2320',
              },
            },
          ],
        },
      },
    ],
  },

  'bug_161win scenario': {
    sequenceID: 'buggy scenario',
    tags: [],
    dataEvent: [
      {
        et: 2,
        etn: 'reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)55555',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '0',
                symbol: '12',
                mask: '111110111',
                count: '8',
              },
            },
            {
              at: 'bonusfeaturewon',
              data: {
                bfw: 'fs',
                bfc: '24',
              },
            },
          ],
          reelSet: 'default',
          stops: ['0', '0', '0'],
          grid: '++44444-444',
        },
      },
      {
        et: 2,
        etn: 'feature_enter',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          bonusFeatureWon: 'fs',
          bonusFeatureCount: '24',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)55555',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['53', '41', '44'],
          grid: '++))..-,+),',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)55FH5',
              },
            },
            {
              at: 'npgw',
              data: {
                winAmount: '10',
                symbol: '1',
                mask: '101010000',
                count: '3',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '2',
                i: '30',
                rarity: 'bronze',
                m: '5',
                oldGlobalM: '1',
                newGlobalM: '6',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '6',
                newM: '7',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['53', '40', '33'],
          grid: '++),).)-+-+',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)555H5',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['51', '31', '27'],
          grid: '++,/)-/))),',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)55555',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['61', '11', '36'],
          grid: '++)**.),*++',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)65555',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['62', '8', '49'],
          grid: '++.+)*,)*-+',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)55555',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['38', '7', '34'],
          grid: '++,,-,++),*',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)5G555',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['51', '33', '41'],
          grid: '++,)+-*))+-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)55555',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['44', '1', '30'],
          grid: '++--*.)*++-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)55G55',
              },
            },
            {
              at: 'npgw',
              data: {
                winAmount: '10',
                symbol: '1',
                mask: '000101010',
                count: '3',
              },
            },
            {
              at: 'np_totalWin',
              data: {
                winAmount: '60',
                m: '7',
                totalWinSum: '70',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '2',
                i: '31',
                rarity: 'silver',
                m: '10',
                oldGlobalM: '7',
                newGlobalM: '17',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '17',
                newM: '18',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['19', '48', '3'],
          grid: '+++*.)*)+))',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)55555',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['55', '0', '34'],
          grid: '+++)-*-+*)*',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)5G555',
              },
            },
            {
              at: 'npgw',
              data: {
                winAmount: '30',
                symbol: '2',
                mask: '000010101',
                count: '3',
              },
            },
            {
              at: 'np_totalWin',
              data: {
                winAmount: '510',
                m: '18',
                totalWinSum: '540',
              },
            },
            {
              at: 'blankBooster',
              data: {
                boosterPos: '2',
                i: '13',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '18',
                newM: '19',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['26', '52', '24'],
          grid: '++)-+,***)*',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)55G55',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['31', '27', '46'],
          grid: '++.+,*+/-)/',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)55555',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['60', '47', '63'],
          grid: '++),))*,.*)',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)55F55',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['24', '10', '12'],
          grid: '++--.+**)),',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)F5555',
              },
            },
            {
              at: 'npgw',
              data: {
                winAmount: '30',
                symbol: '2',
                mask: '000101010',
                count: '3',
              },
            },
            {
              at: 'npgw',
              data: {
                winAmount: '30',
                symbol: '2',
                mask: '010101000',
                count: '3',
              },
            },
            {
              at: 'np_totalWin',
              data: {
                winAmount: '1080',
                m: '19',
                totalWinSum: '1140',
              },
            },
            {
              at: 'blankBooster',
              data: {
                boosterPos: '2',
                i: '13',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '2',
                oldM: '19',
                newM: '21',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['40', '56', '35'],
          grid: '++)*+*)*)*,',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)5F555',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['50', '24', '28'],
          grid: '++)+),-,-**',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)F5555',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['68', '54', '9'],
          grid: '++*),),*)*)',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)55555',
              },
            },
            {
              at: 'npgw',
              data: {
                winAmount: '250',
                symbol: '5',
                mask: '000010101',
                count: '3',
              },
            },
            {
              at: 'np_totalWin',
              data: {
                winAmount: '5000',
                m: '21',
                totalWinSum: '5250',
              },
            },
            {
              at: 'blankBooster',
              data: {
                boosterPos: '2',
                i: '13',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '21',
                newM: '22',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['69', '0', '37'],
          grid: '++)),)-+-)-',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)55555',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['60', '41', '53'],
          grid: '++))+)-*.)*',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)55555',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['51', '50', '54'],
          grid: '++,)*-)*)-+',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)55555',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['12', '18', '51'],
          grid: '++,)+)---)+',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)55555',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['11', '42', '22'],
          grid: '++*-*,))).+',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)5555F',
              },
            },
            {
              at: 'npgw',
              data: {
                winAmount: '50',
                symbol: '3',
                mask: '010101000',
                count: '3',
              },
            },
            {
              at: 'np_totalWin',
              data: {
                winAmount: '1050',
                m: '22',
                totalWinSum: '1100',
              },
            },
            {
              at: 'blankBooster',
              data: {
                boosterPos: '2',
                i: '13',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '22',
                newM: '23',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['54', '36', '1'],
          grid: '++.+)+-+*).',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)5555F',
              },
            },
            {
              at: 'npgw',
              data: {
                winAmount: '30',
                symbol: '2',
                mask: '100010001',
                count: '3',
              },
            },
            {
              at: 'np_totalWin',
              data: {
                winAmount: '660',
                m: '23',
                totalWinSum: '690',
              },
            },
            {
              at: 'blankBooster',
              data: {
                boosterPos: '2',
                i: '13',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '23',
                newM: '24',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['56', '57', '34'],
          grid: '++*)-**+))*',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)5555F',
              },
            },
            {
              at: 'npgw',
              data: {
                winAmount: '100',
                symbol: '4',
                mask: '000000111',
                count: '3',
              },
            },
            {
              at: 'np_totalWin',
              data: {
                winAmount: '2300',
                m: '24',
                totalWinSum: '2400',
              },
            },
            {
              at: 'blankBooster',
              data: {
                boosterPos: '2',
                i: '13',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '24',
                newM: '25',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['49', '5', '12'],
          grid: '++)).).*,,,',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)5555F',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['62', '31', '32'],
          grid: '++./-*/)*)-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)55555',
              },
            },
            {
              at: 'npgw',
              data: {
                winAmount: '30',
                symbol: '2',
                mask: '000000111',
                count: '3',
              },
            },
            {
              at: 'np_totalWin',
              data: {
                winAmount: '720',
                m: '25',
                totalWinSum: '750',
              },
            },
            {
              at: 'blankBooster',
              data: {
                boosterPos: '2',
                i: '13',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '25',
                newM: '26',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['15', '9', '20'],
          grid: '++*,)/-/***',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)55555',
              },
            },
            {
              at: 'npgw',
              data: {
                winAmount: '10',
                symbol: '1',
                mask: '001010100',
                count: '3',
              },
            },
            {
              at: 'np_totalWin',
              data: {
                winAmount: '250',
                m: '26',
                totalWinSum: '260',
              },
            },
            {
              at: 'blankBooster',
              data: {
                boosterPos: '2',
                i: '13',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '26',
                newM: '27',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['24', '58', '17'],
          grid: '++-*)+)))*+',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)55555',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['62', '8', '18'],
          grid: '++.+)*,+*-)',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)75555',
              },
            },
            {
              at: 'npgw',
              data: {
                winAmount: '10',
                symbol: '1',
                mask: '000111000',
                count: '3',
              },
            },
            {
              at: 'np_totalWin',
              data: {
                winAmount: '260',
                m: '27',
                totalWinSum: '270',
              },
            },
            {
              at: 'blankBooster',
              data: {
                boosterPos: '2',
                i: '13',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '27',
                newM: '28',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['19', '58', '26'],
          grid: '+++**)))+*)',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)F7555',
              },
            },
            {
              at: 'npgw',
              data: {
                winAmount: '10',
                symbol: '1',
                mask: '101010000',
                count: '3',
              },
            },
            {
              at: 'np_totalWin',
              data: {
                winAmount: '270',
                m: '28',
                totalWinSum: '280',
              },
            },
            {
              at: 'blankBooster',
              data: {
                boosterPos: '2',
                i: '13',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '28',
                newM: '29',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['50', '61', '49'],
          grid: '++).),))--+',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)5F755',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['23', '35', '55'],
          grid: '++)+*-+++-)',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)55555',
              },
            },
            {
              at: 'npgw',
              data: {
                winAmount: '10',
                symbol: '1',
                mask: '101010000',
                count: '3',
              },
            },
            {
              at: 'npgw',
              data: {
                winAmount: '10',
                symbol: '1',
                mask: '100010001',
                count: '3',
              },
            },
            {
              at: 'np_totalWin',
              data: {
                winAmount: '560',
                m: '29',
                totalWinSum: '580',
              },
            },
            {
              at: 'blankBooster',
              data: {
                boosterPos: '2',
                i: '13',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '2',
                oldM: '29',
                newM: '31',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['0', '53', '18'],
          grid: '++)*)-)++,)',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)55555',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['38', '14', '49'],
          grid: '++,.),*))/+',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)555F5',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['63', '59', '37'],
          grid: '++*),**+,.-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)G555F',
              },
            },
            {
              at: 'npgw',
              data: {
                winAmount: '50',
                symbol: '3',
                mask: '000111000',
                count: '3',
              },
            },
            {
              at: 'npgw',
              data: {
                winAmount: '10',
                symbol: '1',
                mask: '000000111',
                count: '3',
              },
            },
            {
              at: 'np_totalWin',
              data: {
                winAmount: '1800',
                m: '31',
                totalWinSum: '1860',
              },
            },
            {
              at: 'blankBooster',
              data: {
                boosterPos: '2',
                i: '13',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '2',
                oldM: '31',
                newM: '33',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['20', '21', '55'],
          grid: '++)**+++)))',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)5G55F',
              },
            },
            {
              at: 'npgw',
              data: {
                winAmount: '10',
                symbol: '1',
                mask: '111000000',
                count: '3',
              },
            },
            {
              at: 'npgw',
              data: {
                winAmount: '10',
                symbol: '1',
                mask: '000101010',
                count: '3',
              },
            },
            {
              at: 'npgw',
              data: {
                winAmount: '10',
                symbol: '1',
                mask: '010101000',
                count: '3',
              },
            },
            {
              at: 'np_totalWin',
              data: {
                winAmount: '960',
                m: '33',
                totalWinSum: '990',
              },
            },
            {
              at: 'blankBooster',
              data: {
                boosterPos: '2',
                i: '13',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '3',
                oldM: '33',
                newM: '36',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['66', '41', '49'],
          grid: '++))))-)*)+',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)55G5F',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['6', '39', '2'],
          grid: '++.)+),.,))',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)55555',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['64', '2', '30'],
          grid: '++*)*,+*))-',
        },
      },
      {
        et: 2,
        etn: 'feature_exit',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {},
      },
      {
        et: 2,
        etn: 'pick',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'np_totalBonusWin',
              data: {
                w: '16190',
              },
            },
          ],
          choice: 'double_or_nothing',
        },
      },
      {
        et: 2,
        etn: 'don_result',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '16190',
        wc: '0',
        awa: '16190',
        awc: '0',
        c: {
          actions: [
            {
              at: 'payout',
              data: {
                winAmount: '16190',
              },
            },
          ],
        },
      },
    ],
  },
  'FS-x5Bet': {
    sequenceID: 'FS-x5Bet',
    tags: [
      'belt',
      'gridwin_S',
      'bonusfeaturewon_fs_3_9',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      '',
      '',
      '',
      '',
      'chilliBooster_25',
      'multiplierSteps_undefined}',
      'wa_0',
      'awa_0',
      'belt',
      '',
      '',
      'chilliBooster_25',
      'multiplierSteps_undefined}',
      'wa_0',
      'awa_0',
      'belt',
      '',
      '',
      'chilliBooster_25',
      'multiplierSteps_undefined}',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      '',
      '',
      'chilliBooster_10',
      'multiplierSteps_undefined}',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      '',
      '',
      'blankBooster',
      'multiplierSteps_undefined}',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      'belt',
      '',
      '',
      'blankBooster',
      'multiplierSteps_undefined}',
      'wa_0',
      'awa_0',
      'belt',
      'wa_0',
      'awa_0',
      '',
      'wa_0',
      'awa_0',
      '',
      'wa_504200',
      'awa_504200',
    ],
    dataEvent: [
      {
        et: 2,
        etn: 'reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            { at: 'boosterBelt', data: { g: '-)=F555' } },
            {
              at: 'gridwin',
              data: {
                winAmount: '0',
                symbol: '12',
                mask: '100010001',
                count: '3',
              },
            },
            { at: 'bonusfeaturewon', data: { bfw: 'fs_3', bfc: '9' } },
          ],
          reelSet: 'default',
          stops: ['0', '0', '0'],
          grid: '++4)-*4+*/4',
        },
      },
      {
        et: 2,
        etn: 'feature_enter',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: { bonusFeatureWon: 'fs_3', bonusFeatureCount: '9' },
      },
      {
        et: 2,
        etn: 'fs_3_reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)HHH>H' } }],
          reelSet: 'fs',
          stops: ['52', '30', '63'],
          grid: '++-,))/,./)',
        },
      },
      {
        et: 2,
        etn: 'fs_3_reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)55HH8' } }],
          reelSet: 'fs',
          stops: ['45', '16', '34'],
          grid: '++./-+)+))*',
        },
      },
      {
        et: 2,
        etn: 'fs_3_reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            { at: 'boosterBelt', data: { g: '-)HHHH8' } },
            {
              at: 'npgw',
              data: {
                winAmount: '150',
                symbol: '2',
                mask: '111000000',
                count: '3',
              },
            },
            {
              at: 'npgw',
              data: {
                winAmount: '150',
                symbol: '2',
                mask: '101010000',
                count: '3',
              },
            },
            {
              at: 'npgw',
              data: {
                winAmount: '150',
                symbol: '2',
                mask: '100010001',
                count: '3',
              },
            },
            {
              at: 'np_totalWin',
              data: { winAmount: '1800', m: '5', totalWinSum: '2250' },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '2',
                i: '32',
                rarity: 'gold',
                m: '25',
                oldGlobalM: '5',
                newGlobalM: '30',
              },
            },
            { at: 'multiplierSteps', data: { m: '3', oldM: '30', newM: '33' } },
          ],
          reelSet: 'fs',
          stops: ['0', '20', '56'],
          grid: '++***-*)++*',
        },
      },
      {
        et: 2,
        etn: 'fs_3_respin',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            { at: 'boosterBelt', data: { g: '-)HHHH8' } },
            {
              at: 'npgw',
              data: {
                winAmount: '150',
                symbol: '2',
                mask: '101010000',
                count: '3',
              },
            },
            {
              at: 'np_totalWin',
              data: { winAmount: '4800', m: '33', totalWinSum: '4950' },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '2',
                i: '32',
                rarity: 'gold',
                m: '25',
                oldGlobalM: '33',
                newGlobalM: '58',
              },
            },
            { at: 'multiplierSteps', data: { m: '1', oldM: '58', newM: '59' } },
          ],
          reelSet: 'fs',
          stops: ['4', '52', '13'],
          grid: '++*-*+*,.),',
        },
      },
      {
        et: 2,
        etn: 'fs_3_respin',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            { at: 'boosterBelt', data: { g: '-)5HHH8' } },
            {
              at: 'npgw',
              data: {
                winAmount: '50',
                symbol: '1',
                mask: '000111000',
                count: '3',
              },
            },
            {
              at: 'np_totalWin',
              data: { winAmount: '2900', m: '59', totalWinSum: '2950' },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '2',
                i: '32',
                rarity: 'gold',
                m: '25',
                oldGlobalM: '59',
                newGlobalM: '84',
              },
            },
            { at: 'multiplierSteps', data: { m: '1', oldM: '84', newM: '85' } },
          ],
          reelSet: 'fs',
          stops: ['39', '40', '26'],
          grid: '++,,*)))*-)',
        },
      },
      {
        et: 2,
        etn: 'fs_3_respin',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)55HH8' } }],
          reelSet: 'fs',
          stops: ['25', '1', '32'],
          grid: '++/),/--*+.',
        },
      },
      {
        et: 2,
        etn: 'fs_3_reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            { at: 'boosterBelt', data: { g: '-)G5G>G' } },
            {
              at: 'npgw',
              data: {
                winAmount: '50',
                symbol: '1',
                mask: '001010100',
                count: '3',
              },
            },
            {
              at: 'np_totalWin',
              data: { winAmount: '4200', m: '85', totalWinSum: '4250' },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '2',
                i: '31',
                rarity: 'silver',
                m: '10',
                oldGlobalM: '85',
                newGlobalM: '95',
              },
            },
            { at: 'multiplierSteps', data: { m: '1', oldM: '95', newM: '96' } },
          ],
          reelSet: 'fs',
          stops: ['18', '22', '33'],
          grid: '++++)+)-)++',
        },
      },
      {
        et: 2,
        etn: 'fs_3_respin',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)GG5>G' } }],
          reelSet: 'fs',
          stops: ['3', '52', '63'],
          grid: '++)-)**,+))',
        },
      },
      {
        et: 2,
        etn: 'fs_3_reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            { at: 'boosterBelt', data: { g: '-)>85G5' } },
            {
              at: 'npgw',
              data: {
                winAmount: '50',
                symbol: '1',
                mask: '001010100',
                count: '3',
              },
            },
            {
              at: 'np_totalWin',
              data: { winAmount: '4750', m: '96', totalWinSum: '4800' },
            },
            { at: 'blankBooster', data: { boosterPos: '2', i: '13' } },
            { at: 'multiplierSteps', data: { m: '1', oldM: '96', newM: '97' } },
          ],
          reelSet: 'fs',
          stops: ['1', '61', '17'],
          grid: '++-.)+)))-+',
        },
      },
      {
        et: 2,
        etn: 'fs_3_respin',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)5>8G5' } }],
          reelSet: 'fs',
          stops: ['22', '48', '46'],
          grid: '++)*,)*/-)/',
        },
      },
      {
        et: 2,
        etn: 'fs_3_reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)55555' } }],
          reelSet: 'fs',
          stops: ['33', '8', '58'],
          grid: '++-+*+,).-)',
        },
      },
      {
        et: 2,
        etn: 'fs_3_reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)G5G55' } }],
          reelSet: 'fs',
          stops: ['23', '9', '30'],
          grid: '++),*--*+*-',
        },
      },
      {
        et: 2,
        etn: 'fs_3_reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)5G75=' } }],
          reelSet: 'fs',
          stops: ['69', '27', '44'],
          grid: '++)+.)+,-),',
        },
      },
      {
        et: 2,
        etn: 'fs_3_reveal',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            { at: 'boosterBelt', data: { g: '-)HF5>5' } },
            {
              at: 'npgw',
              data: {
                winAmount: '5000',
                symbol: '7',
                mask: '101010000',
                count: '3',
              },
            },
            {
              at: 'np_totalWin',
              data: { winAmount: '480000', m: '97', totalWinSum: '485000' },
            },
            { at: 'blankBooster', data: { boosterPos: '2', i: '13' } },
            { at: 'multiplierSteps', data: { m: '1', oldM: '97', newM: '98' } },
          ],
          reelSet: 'fs',
          stops: ['66', '44', '35'],
          grid: '++/./)/**,,',
        },
      },
      {
        et: 2,
        etn: 'fs_3_respin',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'boosterBelt', data: { g: '-)HHF>5' } }],
          reelSet: 'fs',
          stops: ['33', '43', '2'],
          grid: '++-)++...+)',
        },
      },
      {
        et: 2,
        etn: 'feature_exit',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {},
      },
      {
        et: 2,
        etn: 'pick',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [{ at: 'np_totalBonusWin', data: { w: '504200' } }],
          choice: 'double_or_nothing',
        },
      },
      {
        et: 2,
        etn: 'don_result',
        en: '0',
        ba: '100',
        bc: '0',
        wa: '504200',
        wc: '0',
        awa: '504200',
        awc: '0',
        c: { actions: [{ at: 'payout', data: { winAmount: '504200' } }] },
      },
    ],
  },
  'FS- SmallGambleLost': {
    sequenceID: 'FS- SmallGambleLost',
    tags: [],
    dataEvent: [
      {
        et: 2,
        etn: 'reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)F5G5F',
              },
            },
            {
              at: 'gridwin',
              data: {
                winAmount: '0',
                symbol: '12',
                mask: '000010111',
                count: '4',
              },
            },
            {
              at: 'bonusfeaturewon',
              data: {
                bfw: 'fs',
                bfc: '12',
              },
            },
          ],
          reelSet: 'default',
          stops: ['0', '0', '0'],
          grid: '++*/)-4)444',
        },
      },
      {
        et: 2,
        etn: 'feature_enter',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          bonusFeatureWon: 'fs',
          bonusFeatureCount: '12',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)G5555',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['69', '25', '14'],
          grid: '++)-,)*,-+/',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)=5555',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['24', '48', '42'],
          grid: '++-*)+*-)).',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)F5F55',
              },
            },
            {
              at: 'npgw',
              data: {
                winAmount: '50',
                symbol: '3',
                mask: '001010100',
                count: '3',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '2',
                i: '30',
                rarity: 'bronze',
                m: '5',
                oldGlobalM: '1',
                newGlobalM: '6',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '6',
                newM: '7',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['23', '7', '38'],
          grid: '++),+-+-+,)',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)5F555',
              },
            },
            {
              at: 'npgw',
              data: {
                winAmount: '10',
                symbol: '1',
                mask: '010101000',
                count: '3',
              },
            },
            {
              at: 'np_totalWin',
              data: {
                winAmount: '60',
                m: '7',
                totalWinSum: '70',
              },
            },
            {
              at: 'blankBooster',
              data: {
                boosterPos: '2',
                i: '13',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '7',
                newM: '8',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['65', '59', '65'],
          grid: '++,)))*)).)',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)55F55',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['23', '8', '61'],
          grid: '++)+*-,.+-)',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)65555',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['8', '44', '20'],
          grid: '++,.)*+/-,*',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)55G5F',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['11', '44', '55'],
          grid: '++*.*,++),)',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)F6555',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['39', '26', '20'],
          grid: '++,*))+/*+*',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)55FFH',
              },
            },
            {
              at: 'npgw',
              data: {
                winAmount: '30',
                symbol: '2',
                mask: '100010001',
                count: '3',
              },
            },
            {
              at: 'np_totalWin',
              data: {
                winAmount: '210',
                m: '8',
                totalWinSum: '240',
              },
            },
            {
              at: 'chilliBooster',
              data: {
                boosterPos: '2',
                i: '30',
                rarity: 'bronze',
                m: '5',
                oldGlobalM: '8',
                newGlobalM: '13',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '13',
                newM: '14',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['63', '52', '59'],
          grid: '++*-)**),)*',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)F55FH',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['36', '37', '61'],
          grid: '++../-//+/*',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)5555F',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['42', '60', '25'],
          grid: '++)**,.*-))',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)F5555',
              },
            },
            {
              at: 'npgw',
              data: {
                winAmount: '10',
                symbol: '1',
                mask: '100010001',
                count: '3',
              },
            },
            {
              at: 'np_totalWin',
              data: {
                winAmount: '130',
                m: '14',
                totalWinSum: '140',
              },
            },
            {
              at: 'blankBooster',
              data: {
                boosterPos: '2',
                i: '13',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '14',
                newM: '15',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['50', '22', '48'],
          grid: '++)+/,))-+)',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)FF555',
              },
            },
            {
              at: 'npgw',
              data: {
                winAmount: '10',
                symbol: '1',
                mask: '000000111',
                count: '3',
              },
            },
            {
              at: 'np_totalWin',
              data: {
                winAmount: '140',
                m: '15',
                totalWinSum: '150',
              },
            },
            {
              at: 'blankBooster',
              data: {
                boosterPos: '2',
                i: '13',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '1',
                oldM: '15',
                newM: '16',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['18', '55', '21'],
          grid: '+++,/+**)))',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)5FF55',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['49', '36', '28'],
          grid: '++)+))-,,)*',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)F65F5',
              },
            },
            {
              at: 'npgw',
              data: {
                winAmount: '10',
                symbol: '1',
                mask: '000000111',
                count: '3',
              },
            },
            {
              at: 'npgw',
              data: {
                winAmount: '10',
                symbol: '1',
                mask: '000010101',
                count: '3',
              },
            },
            {
              at: 'np_totalWin',
              data: {
                winAmount: '300',
                m: '16',
                totalWinSum: '320',
              },
            },
            {
              at: 'blankBooster',
              data: {
                boosterPos: '2',
                i: '13',
              },
            },
            {
              at: 'multiplierSteps',
              data: {
                m: '2',
                oldM: '16',
                newM: '18',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['45', '3', '25'],
          grid: '++.+*+)*)))',
        },
      },
      {
        et: 2,
        etn: 'fs_respin',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)5F6F5',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['45', '47', '50'],
          grid: '++.,)+*+)*-',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)55555',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['23', '61', '53'],
          grid: '++).+-)*+-*',
        },
      },
      {
        et: 2,
        etn: 'fs_reveal',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'boosterBelt',
              data: {
                g: '-)5F55F',
              },
            },
          ],
          reelSet: 'fs',
          stops: ['21', '4', '46'],
          grid: '+++),))/)./',
        },
      },
      {
        et: 2,
        etn: 'feature_exit',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {},
      },
      {
        et: 2,
        etn: 'pick',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {
          actions: [
            {
              at: 'np_totalBonusWin',
              data: {
                w: '970',
              },
            },
          ],
          choice: 'double_or_nothing',
        },
      },
      {
        et: 2,
        etn: 'don_result',
        en: '0',
        ba: '0',
        bc: '0',
        wa: '0',
        wc: '0',
        awa: '0',
        awc: '0',
        c: {},
      },
    ],
  },
};
