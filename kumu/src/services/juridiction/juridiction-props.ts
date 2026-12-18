import { IReelsProps } from '@kumu/components/reels/reels-props';
import { KumuSpinStates } from '@kumu/core-enums';
import { DeepPartial } from '@kumu/global/types/deep-partial';

export interface IJuridictionProps {
  name: string;
  acronym: string;
  reelProps?: DeepPartial<IReelsProps>;
}

export const juridictionProperties: IJuridictionProps[] = [
  {
    //None
    name: 'brazil',
    acronym: 'BR',
  },
  {
    // • Spin time 3 seconds minimum
    // • Autoplay 100 rounds maximum
    // • Infinite autoplay not allowed
    name: 'colombia',
    acronym: 'CO',
    reelProps: {
      boosterBeltReels: {
        spinStates: {
          statesDefault: [
            {
              name: KumuSpinStates.DECELLERATE,
              animProps: {
                default: {
                  duration: 0.35,
                },
              },
            },
            {
              name: KumuSpinStates.STOP,
              animProps: {
                default: {
                  duration: 0.3,
                },
              },
            },
          ],
          states: [],
        },
      },
      standardReels: {
        spinStates: {
          statesDefault: [
            {
              name: KumuSpinStates.DECELLERATE,
              animProps: {
                default: {
                  duration: 0.35,
                },
              },
            },
            {
              name: KumuSpinStates.STOP,
              animProps: {
                default: {
                  duration: 0.3,
                },
              },
            },
          ],
          states: [
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 0.25 },
                },
              },
            ],
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 0.5 },
                },
              },
            ],
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 0.75 },
                },
              },
            ],
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 1 },
                },
              },
            ],
          ],
        },
      },
    },
  },
  {
    // None
    name: 'curacao',
    acronym: 'CW',
  },
  {
    //• Spin time 3 seconds minimum
    // • Fast play not allowed
    // • In-game clock set by time from server
    name: 'denmark',
    acronym: 'DK',
    reelProps: {
      boosterBeltReels: {
        spinStates: {
          statesDefault: [
            {
              name: KumuSpinStates.DECELLERATE,
              animProps: {
                default: {
                  duration: 0.35,
                },
              },
            },
            {
              name: KumuSpinStates.STOP,
              animProps: {
                default: {
                  duration: 0.3,
                },
              },
            },
          ],
          states: [],
        },
      },
      standardReels: {
        spinStates: {
          statesDefault: [
            {
              name: KumuSpinStates.DECELLERATE,
              animProps: {
                default: {
                  duration: 0.35,
                },
              },
            },
            {
              name: KumuSpinStates.STOP,
              animProps: {
                default: {
                  duration: 0.3,
                },
              },
            },
          ],
          states: [
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 0.25 },
                },
              },
            ],
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 0.5 },
                },
              },
            ],
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 0.75 },
                },
              },
            ],
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 1 },
                },
              },
            ],
          ],
        },
      },
    },
  },
  {
    // None
    name: 'estonia',
    acronym: 'EE',
  },
  {
    // • Spin time 5 seconds minimum
    // • Autoplay not allowed
    // • Buy feature not allowed
    // • Fast play not allowed
    // • Minimum spin time is an average
    // • Display maximum prize information
    // • Display average payout
    name: 'germany',
    acronym: 'DE',
    reelProps: {
      boosterBeltReels: {
        spinStates: {
          statesDefault: [
            {
              name: KumuSpinStates.DECELLERATE,
              animProps: {
                default: {
                  duration: 0.5,
                },
              },
            },
            {
              name: KumuSpinStates.STOP,
              animProps: {
                default: {
                  duration: 0.4,
                },
              },
            },
          ],
          states: [
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 1 },
                },
              },
            ],
          ],
        },
      },
      standardReels: {
        spinStates: {
          statesDefault: [
            {
              name: KumuSpinStates.DECELLERATE,
              animProps: {
                default: {
                  duration: 0.5,
                },
              },
            },
            {
              name: KumuSpinStates.STOP,
              animProps: {
                default: {
                  duration: 0.4,
                },
              },
            },
          ],
          states: [
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 1.7 },
                },
              },
            ],
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 2 },
                },
              },
            ],
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 2.3 },
                },
              },
            ],
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 2.7 },
                },
              },
            ],
          ],
        },
      },
    },
  },
  {
    //	None
    name: 'gibraltar',
    acronym: 'GI',
  },
  {
    // • Spin time 2 seconds minimum
    name: 'greece',
    acronym: 'GR',
    reelProps: {
      boosterBeltReels: {
        spinStates: {
          statesDefault: [
            {
              name: KumuSpinStates.DECELLERATE,
              animProps: {
                default: {
                  duration: 0.15,
                },
              },
            },
          ],
          states: [],
        },
      },
      standardReels: {
        spinStates: {
          statesDefault: [
            {
              name: KumuSpinStates.DECELLERATE,
              animProps: {
                default: {
                  duration: 0.15,
                },
              },
            },
          ],
          states: [
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 0.1 },
                },
              },
            ],
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 0.15 },
                },
              },
            ],
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 0.2 },
                },
              },
            ],
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 0.25 },
                },
              },
            ],
          ],
        },
      },
    },
  },
  {
    //None
    name: 'italy',
    acronym: 'IT',
  },
  {
    //None
    name: 'isleOfMan',
    acronym: 'IM',
  },
  {
    //None
    name: 'kahnawake',
    acronym: 'CA-KW',
  },
  {
    //None
    name: 'latvia',
    acronym: 'LV',
  },
  {
    //• Autoplay not allowed
    name: 'lithuania',
    acronym: 'LT',
  },
  {
    //None
    name: 'malta',
    acronym: 'MT',
  },
  {
    //• Autoplay not allowed
    name: 'netherlands',
    acronym: 'NL',
  },
  {
    //• Infinite autoplay not allowed
    // • Disable playing a game round until the menu is closed
    // • Disable automatic bet lowering
    name: 'newJersey',
    acronym: 'US-NJ',
  },
  {
    // • Autoplay not allowed
    // • Spin time 2.5 seconds minimum
    // • Fast play not allowed
    // • Internal, skip feature not allowed
    // • Disable celebration for low wins
    name: 'ontario',
    acronym: 'ON',
    reelProps: {
      boosterBeltReels: {
        spinStates: {
          statesDefault: [
            {
              name: KumuSpinStates.DECELLERATE,
              animProps: {
                default: {
                  duration: 0.4,
                },
              },
            },
            {
              name: KumuSpinStates.STOP,
              animProps: {
                default: {
                  duration: 0.2,
                },
              },
            },
          ],
          states: [],
        },
      },
      standardReels: {
        spinStates: {
          statesDefault: [
            {
              name: KumuSpinStates.DECELLERATE,
              animProps: {
                default: {
                  duration: 0.25,
                },
              },
            },
            {
              name: KumuSpinStates.STOP,
              animProps: {
                default: {
                  duration: 0.2,
                },
              },
            },
          ],
          states: [
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 0.2 },
                },
              },
            ],
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 0.3 },
                },
              },
            ],
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 0.5 },
                },
              },
            ],
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 0.61 },
                },
              },
            ],
          ],
        },
      },
    },
  },
  {
    // • Autoplay 50 rounds maximum
    // • Infinite autoplay not allowed
    name: 'pennsylvania',
    acronym: 'US-PA',
  },
  {
    //None
    name: 'peru',
    acronym: 'PE',
  },
  {
    //None
    name: 'romania',
    acronym: 'RO',
  },
  {
    // • Spin time 3 seconds minimum
    // • Autoplay 100 rounds maximum
    // • Infinite autoplay not allowed
    name: 'spain',
    acronym: 'ES',
    reelProps: {
      boosterBeltReels: {
        spinStates: {
          statesDefault: [
            {
              name: KumuSpinStates.DECELLERATE,
              animProps: {
                default: {
                  duration: 0.35,
                },
              },
            },
            {
              name: KumuSpinStates.STOP,
              animProps: {
                default: {
                  duration: 0.3,
                },
              },
            },
          ],
          states: [],
        },
      },
      standardReels: {
        spinStates: {
          statesDefault: [
            {
              name: KumuSpinStates.DECELLERATE,
              animProps: {
                default: {
                  duration: 0.35,
                },
              },
            },
            {
              name: KumuSpinStates.STOP,
              animProps: {
                default: {
                  duration: 0.3,
                },
              },
            },
          ],
          states: [
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 0.25 },
                },
              },
            ],
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 0.5 },
                },
              },
            ],
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 0.75 },
                },
              },
            ],
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 1 },
                },
              },
            ],
          ],
        },
      },
    },
  },
  {
    // • Spin time 3 seconds minimum
    // • Fast play not allowed
    name: 'sweden',
    acronym: 'SE',
    reelProps: {
      boosterBeltReels: {
        spinStates: {
          statesDefault: [
            {
              name: KumuSpinStates.DECELLERATE,
              animProps: {
                default: {
                  duration: 0.35,
                },
              },
            },
            {
              name: KumuSpinStates.STOP,
              animProps: {
                default: {
                  duration: 0.3,
                },
              },
            },
          ],
          states: [],
        },
      },
      standardReels: {
        spinStates: {
          statesDefault: [
            {
              name: KumuSpinStates.DECELLERATE,
              animProps: {
                default: {
                  duration: 0.35,
                },
              },
            },
            {
              name: KumuSpinStates.STOP,
              animProps: {
                default: {
                  duration: 0.3,
                },
              },
            },
          ],
          states: [
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 0.25 },
                },
              },
            ],
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 0.5 },
                },
              },
            ],
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 0.75 },
                },
              },
            ],
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 1 },
                },
              },
            ],
          ],
        },
      },
    },
  },
  {
    // None
    name: 'switzerland',
    acronym: 'CH',
  },
  {
    //None
    name: 'tobique',
    acronym: 'CA-TO',
  },
  {
    // • Advanced autoplay settings enabled
    // • Infinite autoplay not allowed
    // • Automatic bet lowering not allowed
    // • Buy feature not allowed
    // • Autoplay not allowed
    // • Internal, skip feature not allowed
    // • Spin time 2.5 seconds minimum
    // • Fast play not allowed
    // • Stop autoplay at start of feature
    // • Disable celebration for low wins
    // • Player acknowledge start of feature
    // • Player acknowledge end of feature
    name: 'unitedKingdom',
    acronym: 'UK',
    reelProps: {
      boosterBeltReels: {
        spinStates: {
          statesDefault: [
            {
              name: KumuSpinStates.DECELLERATE,
              animProps: {
                default: {
                  duration: 0.4,
                },
              },
            },
            {
              name: KumuSpinStates.STOP,
              animProps: {
                default: {
                  duration: 0.2,
                },
              },
            },
          ],
          states: [],
        },
      },
      standardReels: {
        spinStates: {
          statesDefault: [
            {
              name: KumuSpinStates.DECELLERATE,
              animProps: {
                default: {
                  duration: 0.25,
                },
              },
            },
            {
              name: KumuSpinStates.STOP,
              animProps: {
                default: {
                  duration: 0.2,
                },
              },
            },
          ],
          states: [
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 0.2 },
                },
              },
            ],
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 0.3 },
                },
              },
            ],
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 0.5 },
                },
              },
            ],
            [
              {
                name: KumuSpinStates.DECELLERATE,
                animProps: {
                  default: { delay: 0.61 },
                },
              },
            ],
          ],
        },
      },
    },
  },
];
