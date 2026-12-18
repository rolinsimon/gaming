import { IKumuPopupPixiContentProps } from '@kumu/components/html/popup/popup-interfaces';
import { DeepPartial } from '@kumu/global/types/deep-partial';

export const chompWheelTriggerProps: DeepPartial<IKumuPopupPixiContentProps> = {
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
      label: 'FsExtraPortrait',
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
        label: 'boardFsExtra',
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
                  keyI18: 'congratulations_uc',
                  textArea: {
                    // show: true,
                    width: 600,
                    height: 110,
                  },
                  style: {
                    fontSize: 110,
                  },
                },
                {
                  slotName: 'text_youwon',
                  keyI18: 'max_win_wheel_triggered_uc',
                  textArea: {
                    // show: true,
                    width: 600,
                    height: 75,
                  },
                  style: {
                    fontSize: 55,
                  },
                },
                {
                  slotName: 'text_count',
                  keyI18: 'max_win_wheel_title_uc',
                  textArea: {
                    // show: true,
                    width: 600,
                    height: 140,
                  },
                  style: {
                    fontSize: 100,
                  },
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
        label: 'boardFsExtra',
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
                  keyI18: 'congratulations_uc',
                  textArea: {
                    // show: true,
                    width: 600,
                    height: 110,
                  },
                  style: {
                    fontSize: 110,
                  },
                },
                {
                  slotName: 'text_youwon',
                  keyI18: 'max_win_wheel_triggered_uc',
                  textArea: {
                    // show: true,
                    width: 600,
                    height: 75,
                  },
                  style: {
                    fontSize: 55,
                  },
                },
                {
                  slotName: 'text_count',
                  keyI18: 'max_win_wheel_title_uc',
                  textArea: {
                    // show: true,
                    width: 600,
                    height: 140,
                  },
                  style: {
                    fontSize: 100,
                  },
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
