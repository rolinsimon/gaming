import { IKumuPopupPixiContentProps } from '@kumu/components/html/popup/popup-interfaces';
import { useAVariable } from '@kumu/components/pixi/popup/pixi-popup-default-content';
import { DeepPartial } from '@kumu/global/types/deep-partial';

export const chompGambleChoiceProps: DeepPartial<IKumuPopupPixiContentProps> = {
  showOverlayProps: {
    opacity: 0.8,
    duration: 0.3,
    continue: false,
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
                buttonIn: 'buttons_in',
                buttonIdle: '',
                buttonOut: 'buttons_out',
              },
              texts: [
                {
                  slotName: 'text_title',
                  keyI18: 'take_a_chance',
                  textArea: {
                    // show: true,
                    width: 600,
                    height: 90,
                  },
                  style: {
                    fontSize: 110,
                  },
                },
                {
                  slotName: 'button_left',
                  keyI18: 'collect',
                  textArea: {
                    // show: true,
                    width: 200,
                    height: 80,
                  },
                  style: {
                    fontSize: 50,
                  },
                },
                {
                  slotName: 'text_result',
                  text: useAVariable + 'amountFrom',
                  textArea: {
                    // show: true,
                    width: 600,
                    height: 140,
                  },
                  style: {
                    fontSize: 140,
                  },
                },
                {
                  slotName: 'button_right',
                  keyI18: 'gamble',
                  textArea: {
                    // show: true,
                    width: 200,
                    height: 80,
                  },
                  style: {
                    fontSize: 50,
                  },
                },
              ],
              buttons: [
                {
                  slotName: 'button_left',
                  callback: useAVariable + 'callbackCollect',
                  hitArea: {
                    // show: true,
                    width: 200,
                    height: 80,
                  },
                },
                {
                  slotName: 'button_right',
                  callback: useAVariable + 'callbackGamble',
                  hitArea: {
                    // show: true,
                    width: 200,
                    height: 80,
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
                buttonIn: 'buttons_in',
                buttonIdle: '',
                buttonOut: 'buttons_out',
              },
              texts: [
                {
                  slotName: 'text_title',
                  keyI18: 'take_a_chance',
                  textArea: {
                    // show: true,
                    width: 600,
                    height: 90,
                  },
                  style: {
                    fontSize: 110,
                  },
                },
                {
                  slotName: 'text_result',
                  text: useAVariable + 'amountFrom',
                  textArea: {
                    // show: true,
                    width: 600,
                    height: 140,
                  },
                  style: {
                    fontSize: 140,
                  },
                },
                {
                  slotName: 'button_left',
                  keyI18: 'collect',
                  textArea: {
                    // show: true,
                    width: 200,
                    height: 80,
                  },
                  style: {
                    fontSize: 50,
                  },
                },
                {
                  slotName: 'button_right',
                  keyI18: 'gamble',
                  textArea: {
                    // show: true,
                    width: 200,
                    height: 80,
                  },
                  style: {
                    fontSize: 50,
                  },
                },
              ],
              buttons: [
                {
                  slotName: 'button_left',
                  callback: useAVariable + 'callbackCollect',
                  hitArea: {
                    // show: true,
                    width: 200,
                    height: 80,
                  },
                },
                {
                  slotName: 'button_right',
                  callback: useAVariable + 'callbackGamble',
                  hitArea: {
                    // show: true,
                    width: 200,
                    height: 80,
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
};
