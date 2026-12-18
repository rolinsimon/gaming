import { IKumuPopupPixiContentProps } from '@kumu/components/html/popup/popup-interfaces';
import { useAVariable } from '@kumu/components/pixi/popup/pixi-popup-default-content';
import { DeepPartial } from '@kumu/global/types/deep-partial';

export const chompFsEndProps: DeepPartial<IKumuPopupPixiContentProps> = {
  showOverlayProps: {
    opacity: 0.8,
    duration: 0.3,
  },
  transitionInProps: {
    duration: 1,
    scaleFrom: {
      x: 1,
      y: 1,
    },
    scaleTo: {
      x: 1,
      y: 1,
    },
  },
  transitionOutProps: {
    duration: 1,
    scaleFrom: {
      x: 1,
      y: 1,
    },
    scaleTo: {
      x: 1,
      y: 1,
    },
  },
  defaultTextStyle: {
    fontFamily: 'crashalike',
    fill: '#fff4d2',
    stroke: '#3b2412',
    align: 'center',
    wordWrap: true,
    wordWrapWidth: 520,
    fontSize: 70,
  },
  portrait: {
    mainContainer: {
      label: 'FsEndPortrait',
      type: 'container',
      offset: {
        x: 0,
        y: 0,
      },
      scale: {
        x: 1,
        y: 1,
      },
      pivot: {
        x: 0,
        y: 0,
      },
    },
    statics: [
      {
        type: 'container',
        label: 'boardFsEnd',
        offset: {
          x: 0,
          y: 0,
        },
        statics: [
          {
            type: 'spine',
            label: 'fs-award',
            spineProps: {
              skeletonName: 'fs-award-data',
              atlasName: 'fs-award-atlas',
              verticalBleed: 0.1,
              animations: {
                in: 'in',
                idle: 'idle',
                out: 'out',
              },
              texts: [
                {
                  slotName: 'text_title',
                  keyI18: 'total_win_uc',
                  textArea: {
                    // show: true,
                    width: 600,
                    height: 90,
                  },
                  style: {
                    fontSize: 120,
                  },
                },
                {
                  slotName: 'text_result',
                  text: useAVariable + 'totalWin',
                  textArea: {
                    // show: true,
                    width: 600,
                    height: 180,
                  },
                  style: {
                    fontSize: 170,
                  },
                },
                {
                  slotName: 'text_freespins',
                  keyI18: 'num_free_spins_played',
                  replacementsI18: {
                    totalFreespins: useAVariable + 'awarded',
                    x: '',
                  },
                  textArea: {
                    // show: true,
                    width: 700,
                    height: 90,
                  },
                  style: {
                    fontSize: 80,
                  },
                },
                {
                  slotName: 'text_press',
                  text: '',
                },
              ],
            },
            dimension: {
              x: -520,
              y: -650,
              width: 990,
              height: 1200,
            },
          },
        ],
      },
    ],
  },
  landscape: {
    mainContainer: {
      type: 'container',
      label: 'introLandscape',
      offset: {
        x: 0,
        y: -100,
      },
      scale: {
        x: 1,
        y: 1,
      },
      pivot: {
        x: 300,
        y: 0,
      },
    },
    statics: [
      {
        type: 'container',
        label: 'boardFsEnd',
        offset: {
          x: 0,
          y: 0,
        },
        statics: [
          {
            type: 'spine',
            label: 'fs-award',
            spineProps: {
              skeletonName: 'fs-award-data',
              atlasName: 'fs-award-atlas',
              verticalBleed: 0,
              animations: {
                in: 'in',
                idle: 'idle',
                out: 'out',
              },
              texts: [
                {
                  slotName: 'text_title',
                  keyI18: 'total_win_uc',
                  textArea: {
                    // show: true,
                    width: 600,
                    height: 90,
                  },
                  style: {
                    fontSize: 120,
                  },
                },
                {
                  slotName: 'text_result',
                  text: useAVariable + 'totalWin',
                  textArea: {
                    // show: true,
                    width: 600,
                    height: 180,
                  },
                  style: {
                    fontSize: 170,
                  },
                },
                {
                  slotName: 'text_freespins',
                  keyI18: 'num_free_spins_played',
                  replacementsI18: {
                    totalFreespins: useAVariable + 'awarded',
                    x: '',
                  },
                  textArea: {
                    // show: true,
                    width: 700,
                    height: 90,
                  },
                  style: {
                    fontSize: 80,
                  },
                },
                {
                  slotName: 'text_press',
                  text: '',
                },
              ],
            },
            dimension: {
              x: -521.94,
              y: -653.36,
              width: 992,
              height: 1213.2,
            },
          },
        ],
      },
    ],
  },
};
