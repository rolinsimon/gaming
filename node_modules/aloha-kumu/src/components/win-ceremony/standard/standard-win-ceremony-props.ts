import {  TextOptions } from 'pixi.js';

import { KumuBigWinTier } from '@kumu/components/win-ceremony/base/base-win-ceremony-interfaces';
import { CoreLayer } from '@kumu/services/layer/layer-service';

export interface IStandardWinCeremonyProps {
  layerName: keyof typeof CoreLayer;
  winValue: {
    label: string;
    delayIn: number;
    delayOut: number;
    speed: number;
    x: number;
    y: number;
    textOptions: TextOptions;
  };
  winText: {
    label: string;
    i18nKey: string;
    x: number;
    y: number;
    textOptions: TextOptions;
  };
  bigWinTiers: KumuBigWinTier[];
}

export const defaultStandardWinCeremonyProps: IStandardWinCeremonyProps = {
  layerName: CoreLayer.WIN_UI,
  winValue: {
    label: 'StandardWinCeremony_win-value',
    delayIn: 0.0,
    delayOut: 1.5,
    speed: 0.1,
    x: 0,
    y: 350,
    textOptions: {
      anchor: {
        x: 0.5,
        y: 0.5,
      },
      style: {
        fontFamily: 'Arial, Helvetica, sans-serif',
        fontSize: 90,
        fontWeight: '900',
        fill: 0xfee462,
      },
    },
  },
  winText: {
    label: 'StandardWinCeremony_win-text',
    i18nKey: 'you_win',
    x: 0,
    y: 290,
    textOptions: {
      anchor: {
        x: 0.5,
        y: 0.5,
      },
      style: {
        align: 'center',
        fill: {
          type: 'linear',
          start: { x: 0, y: 0 },
          end: { x: 0, y: 1 },
          colorStops: [
            { offset: 0, color: '#ffb30f' },
            { offset: 0.6, color: '#e48c11' },
            { offset: 1, color: '#ff3300' },
          ],
          textureSpace: 'local',
        },
        fontFamily: 'Arial, Helvetica, sans-serif',
        fontSize: 40,
        fontWeight: '900',
        dropShadow: {
          distance: 4,
          color: 0x000000,
          angle: 1.4,
        },
        stroke: {
          color: 0x000000,
          width: 3,
        },
      },
    },
  },
  bigWinTiers: [
    {
      multiplier: 10,
      i18nKey: 'big_win',
    },
    {
      multiplier: 50,
      i18nKey: 'mega_win',
    },
    {
      multiplier: 100,
      i18nKey: 'super_win',
    },
  ],
};
