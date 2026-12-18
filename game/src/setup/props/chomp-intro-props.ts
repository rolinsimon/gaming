import {
  IKumuPopupPixiCarouselContentProps,
  IPixiPopupsOrientationProps,
} from '@kumu/components/html/popup/popup-interfaces';
import { popupCarouselContainer } from '@kumu/components/pixi/popup/pixi-popup-carousel-content';
import { DeepPartial } from '@kumu/global/types/deep-partial';

const portrait: DeepPartial<IPixiPopupsOrientationProps> = {
  mainContainer: {
    label: 'introPortrait',
    type: 'container',
    offset: {
      x: 540,
      y: 960,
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
      label: 'title',
      offset: {
        x: 0,
        y: -680,
      },
      statics: [
        {
          type: 'sprite',
          offset: {
            y: 0,
          },
          scale: {
            x: 1.5,
            y: 1.5,
          },
          frame: 'preloader-game-logo',
        },
      ],
    },
    {
      type: 'container',
      label: popupCarouselContainer,
      statics: [
        {
          type: 'container',
          label: 'board-1',
          offset: {
            x: 0,
            y: 0,
          },
          statics: [
            {
              type: 'sprite',
              scale: {
                x: 2.4,
                y: 2.4,
              },
              frame: 'intro-belt',
            },
            {
              type: 'text',
              label: 'intro_belt',
              textStyle: {
                fontSize: 88,
              },
              offset: {
                x: 0,
                y: 45,
              },
              textArea: {
                // show: true,
                width: 591,
                height: 430,
              },
            },
          ],
        },
        {
          type: 'container',
          label: 'board-2',
          offset: {
            x: 0,
            y: 0,
          },
          statics: [
            {
              type: 'sprite',
              scale: {
                x: 2.4,
                y: 2.4,
              },
              frame: 'intro-chilly',
            },
            {
              type: 'text',
              label: 'intro_chilly',
              textStyle: {
                fontSize: 88,
              },
              offset: {
                x: 0,
                y: 45,
              },
              textArea: {
                // show: true,
                width: 591,
                height: 430,
              },
            },
          ],
        },
        {
          type: 'container',
          label: 'board-3',
          offset: {
            x: 0,
            y: 0,
          },
          statics: [
            {
              type: 'sprite',
              scale: {
                x: 2.4,
                y: 2.4,
              },
              frame: 'intro-chomp',
            },
            {
              type: 'text',
              label: 'intro_chomp',
              textStyle: {
                fontSize: 88,
              },
              offset: {
                x: 0,
                y: 45,
              },
              textArea: {
                // show: true,
                width: 591,
                height: 430,
              },
            },
          ],
        },
      ],
    },
  ],
};
const landscape: DeepPartial<IPixiPopupsOrientationProps> = {
  mainContainer: {
    type: 'container',
    label: 'introLandscape',
    offset: {
      x: 960,
      y: 525,
    },
    pivot: {
      x: 300,
      y: 0,
    },
  },
  statics: [
    {
      type: 'container',
      label: 'title',
      offset: {
        x: 300,
        y: -325,
      },
      statics: [
        {
          type: 'sprite',
          offset: {
            y: 0,
          },
          scale: {
            x: 1,
            y: 1,
          },
          frame: 'preloader-game-logo',
        },
      ],
    },
    {
      type: 'container',
      label: 'boards',
      offset: {
        x: -300,
        y: 150,
      },
      statics: [
        {
          type: 'container',
          label: 'board-1',
          offset: {
            x: 0,
            y: 0,
          },
          statics: [
            {
              type: 'sprite',
              offset: {
                y: 0,
              },
              scale: {
                x: 1.1,
                y: 1.1,
              },
              frame: 'intro-belt',
            },
            {
              type: 'text',
              label: 'intro_belt',
              textStyle: {
                fontSize: 40,
              },
              offset: {
                x: 0,
                y: 25,
              },
              textArea: {
                // show: true,
                width: 275,
                height: 190,
              },
            },
          ],
        },
        {
          type: 'container',
          label: 'board-2',
          offset: {
            x: 600,
            y: 0,
          },
          statics: [
            {
              type: 'sprite',
              scale: {
                x: 1.1,
                y: 1.1,
              },
              frame: 'intro-chilly',
            },
            {
              type: 'text',
              label: 'intro_chilly',
              textStyle: {
                fontSize: 40,
              },
              offset: {
                x: 0,
                y: 25,
              },
              textArea: {
                // show: true,
                width: 275,
                height: 190,
              },
            },
          ],
        },
        {
          type: 'container',
          label: 'board-3',
          offset: {
            x: 1230,
            y: 0,
          },
          statics: [
            {
              type: 'sprite',
              scale: {
                x: 1.1,
                y: 1.1,
              },
              frame: 'intro-chomp',
            },
            {
              type: 'text',
              label: 'intro_chomp',
              textStyle: {
                fontSize: 40,
              },
              offset: {
                x: 0,
                y: 25,
              },
              textArea: {
                // show: true,
                width: 275,
                height: 190,
              },
            },
          ],
        },
      ],
    },
  ],
};

export const chompIntroProps: DeepPartial<IKumuPopupPixiCarouselContentProps> =
  {
    showOverlayProps: {
      opacity: 0.7,
      duration: 0.3,
    },
    defaultTextStyle: {
      fontFamily: 'crashalike',
    },
    portrait: portrait,
    landscape: landscape,
  };
