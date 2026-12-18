import gsap from 'gsap';
import { TextStyle } from 'pixi.js';

import { IKumuSceneTransitionProps } from '@kumu/global/global-interfaces';
import { ZoomIn } from '@kumu/global/scenes/transitions/zoom-in';
import { ZoomOut } from '@kumu/global/scenes/transitions/zoom-out';
import { CoreLayer } from '@kumu/services/layer/layer-service';

export interface ShowerFrequency {
  back: number;
  front: number;
  flower: number;
  leaf: number;
}

export interface ParallaxBigWinTier {
  multiplier: number;
  sceneLabel: string;
  countupEase: gsap.EaseString;
  showerFrequency: ShowerFrequency;
}

export interface IParallaxBigWinSpriteProps {
  atlas: string;
  name: string;
  x: number;
  y: number;
  rotation?: number;
  scale?: {
    x: number;
    y: number;
  };
  anchor?: {
    x: number;
    y: number;
  };
  parallaxEffect?: {
    x: number;
    y: number;
  };
}

export interface IParallaxBigWinSceneProps {
  label: string;
  x: number;
  y: number;
  transitions: IKumuSceneTransitionProps;
  sprites: IParallaxBigWinSpriteProps[];
}

export interface IParallaxWinCeremonyProps {
  layerName: keyof typeof CoreLayer;
  timing: {
    individualWin: number;
    individualWinEase: gsap.EaseString;
    additionalWin: number;
    additionalWinEase: gsap.EaseString;
    ceremonyTier: number[];
  };
  winValue: {
    label: string;
    text: string;
    x: number;
    y: number;
    yLandscape?: number;
    anchor: {
      x: number;
      y: number;
    };
    style: Partial<TextStyle>;
  };
  bigWinTiers: ParallaxBigWinTier[];
  scenes: IParallaxBigWinSceneProps[];
}

const viewWidth = 2048;
const viewHeight = 2048;

export const defaultParallaxWinProps: IParallaxWinCeremonyProps = {
  layerName: CoreLayer.WIN_UI,
  timing: {
    individualWin: 0.7,
    individualWinEase: 'none',
    additionalWin: 0.3,
    additionalWinEase: 'none',
    ceremonyTier: [1, 4, 4, 10],
  },
  winValue: {
    label: 'Tiki-WinValue',
    text: '€0.00',
    x: 0,
    y: 350,
    yLandscape: 450,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    style: {
      fontFamily: 'tiki-font',
      fontSize: 120,
      align: 'center',
    },
  },
  bigWinTiers: [
    {
      multiplier: 10,
      sceneLabel: 'BigWin',
      countupEase: 'power1.out',
      showerFrequency: {
        back: 0.3,
        front: 0.35,
        flower: 0.2,
        leaf: 0.08,
      },
    },
    {
      multiplier: 50,
      sceneLabel: 'MegaWin',
      countupEase: 'power1.out',
      showerFrequency: {
        back: 0.2,
        front: 0.25,
        flower: 0.15,
        leaf: 0.05,
      },
    },
    {
      multiplier: 100,
      sceneLabel: 'SuperWin',
      countupEase: 'power1.out',
      showerFrequency: {
        back: 0.1,
        front: 0.15,
        flower: 0.08,
        leaf: 0.01,
      },
    },
  ],
  scenes: [
    {
      label: 'BigWin',
      x: 0,
      y: 0,
      transitions: {
        in: { transitionClass: ZoomIn, props: { duration: 0.5 } },
        out: { transitionClass: ZoomOut, props: { duration: 0.5 } },
      },
      sprites: [
        {
          atlas: 'big-wins',
          name: 'Nebula',
          x: 0,
          y: 0,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 4,
            y: 2,
          },
        },
        {
          atlas: 'big-wins',
          name: 'Particle alpha white',
          x: 0,
          y: 0,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 7,
            y: 4,
          },
        },
        {
          atlas: 'big-wins',
          name: 'Particles Orange',
          x: 0,
          y: 0,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 8,
            y: 4,
          },
        },
        {
          atlas: 'big-wins',
          name: 'Lense Flare',
          x: 0,
          y: 0,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 10,
            y: 6,
          },
        },
        {
          atlas: 'big-wins',
          name: 'hula 1',
          x: viewWidth * -0.05,
          y: 0,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 24,
            y: 14,
          },
        },
        {
          atlas: 'big-wins',
          name: 'hearts 1',
          x: viewWidth * -0.11,
          y: viewHeight * -0.2,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 38,
            y: 22,
          },
        },
        {
          atlas: 'big-wins',
          name: 'pineapple 1',
          x: viewWidth * 0.075,
          y: viewHeight * -0.1,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 12,
            y: 10,
          },
        },
        {
          atlas: 'big-wins',
          name: 'text 1',
          x: viewWidth * 0.15,
          y: viewHeight * -0.05,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 24,
            y: 14,
          },
        },
        {
          atlas: 'big-wins',
          name: 'text 1.1',
          x: viewWidth * 0.14,
          y: viewHeight * -0.11,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 32,
            y: 18,
          },
        },
        {
          atlas: 'big-wins',
          name: 'BIG WIN',
          x: 1,
          y: 1,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 36,
            y: 20,
          },
        },
      ],
    },
    {
      label: 'MegaWin',
      x: 0,
      y: 0,
      transitions: {
        in: { transitionClass: ZoomIn, props: { duration: 0.5 } },
        out: { transitionClass: ZoomOut, props: { duration: 0.5 } },
      },
      sprites: [
        {
          atlas: 'big-wins',
          name: 'Nebula',
          x: 0,
          y: 0,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 4,
            y: 2,
          },
        },
        {
          atlas: 'big-wins',
          name: 'Particle alpha white',
          x: 0,
          y: 0,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 7,
            y: 5,
          },
        },
        {
          atlas: 'big-wins',
          name: 'Particles Orange',
          x: 0,
          y: 0,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 8,
            y: 4,
          },
        },
        {
          atlas: 'big-wins',
          name: 'Lense Flare',
          x: 0,
          y: 0,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 10,
            y: 6,
          },
        },
        {
          atlas: 'big-wins',
          name: 'Hula 2',
          x: 0,
          y: 0,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 24,
            y: 14,
          },
        },
        {
          atlas: 'big-wins',
          name: 'Hearts 2',
          x: viewWidth * 0.07,
          y: viewHeight * -0.19,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 28,
            y: 16,
          },
        },
        {
          atlas: 'big-wins',
          name: 'Guava 2',
          x: viewWidth * -0.15,
          y: viewHeight * -0.15,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 16,
            y: 8,
          },
        },
        {
          atlas: 'big-wins',
          name: 'Shocks',
          x: viewWidth * -0.14,
          y: viewHeight * -0.033,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 28,
            y: 16,
          },
        },
        {
          atlas: 'big-wins',
          name: 'Pineapple 2',
          x: viewWidth * -0.15,
          y: viewHeight * -0.032,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 32,
            y: 20,
          },
        },
        {
          atlas: 'big-wins',
          name: 'watermelon 2',
          x: viewWidth * 0.1,
          y: viewHeight * 0.034,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 38,
            y: 24,
          },
        },
        {
          atlas: 'big-wins',
          name: 'MEGA WIN',
          x: 1,
          y: 1,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 36,
            y: 20,
          },
        },
      ],
    },
    {
      label: 'SuperWin',
      x: 0,
      y: 0,
      transitions: {
        in: { transitionClass: ZoomIn, props: { duration: 0.5 } },
        out: { transitionClass: ZoomOut, props: { duration: 0.5 } },
      },
      sprites: [
        {
          atlas: 'big-wins',
          name: 'Nebula',
          x: 0,
          y: 0,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 4,
            y: 2,
          },
        },
        {
          atlas: 'big-wins',
          name: 'Particle alpha white',
          x: 0,
          y: 0,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 7,
            y: 4,
          },
        },
        {
          atlas: 'big-wins',
          name: 'Particles Orange',
          x: 0,
          y: 0,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 8,
            y: 4,
          },
        },
        {
          atlas: 'big-wins',
          name: 'Lense Flare',
          x: 0,
          y: 0,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 10,
            y: 6,
          },
        },
        {
          atlas: 'big-wins',
          name: 'shocks 3',
          x: viewWidth * -0.05,
          y: viewHeight * -0.17,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 24,
            y: 16,
          },
        },
        {
          atlas: 'big-wins',
          name: 'explosion 3',
          x: viewWidth * 0.13,
          y: viewHeight * -0.04,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 28,
            y: 18,
          },
        },
        {
          atlas: 'big-wins',
          name: 'hula 3',
          x: 0,
          y: viewHeight * 0.01,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 32,
            y: 22,
          },
        },
        {
          atlas: 'big-wins',
          name: 'dragonfruit 3',
          x: viewWidth * -0.15,
          y: viewHeight * -0.14,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 36,
            y: 24,
          },
        },
        {
          atlas: 'big-wins',
          name: 'passionfruit 3',
          x: viewWidth * 0.05,
          y: viewHeight * -0.175,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 28,
            y: 18,
          },
        },
        {
          atlas: 'big-wins',
          name: 'guava 3',
          x: viewWidth * -0.13,
          y: viewHeight * 0.04,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 24,
            y: 16,
          },
        },
        {
          atlas: 'big-wins',
          name: 'watermelon 3',
          x: viewWidth * 0.1,
          y: viewHeight * 0.09,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 22,
            y: 12,
          },
        },
        {
          atlas: 'big-wins',
          name: 'pineapple 3',
          x: viewWidth * 0.105,
          y: viewHeight * -0.07,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 28,
            y: 24,
          },
        },
        {
          atlas: 'big-wins',
          name: 'SUPER WIN',
          x: 1,
          y: 1,
          anchor: {
            x: 0.5,
            y: 0.5,
          },
          parallaxEffect: {
            x: 36,
            y: 20,
          },
        },
      ],
    },
  ],
};
