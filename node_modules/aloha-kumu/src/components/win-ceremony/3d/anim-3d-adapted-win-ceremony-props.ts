import { CoreLayer } from '@kumu/services/layer/layer-service';

export interface IAnim3DAdaptedBigWinTier {
  multiplierFrom: number;
  multiplierTo: number;
  i18nKey: string;
}

export interface IAnim3DWinCeremonyProps {
  layerName: keyof typeof CoreLayer;
  bigWinTiers: IAnim3DAdaptedBigWinTier[];
}

export const defaultAnim3dAdaptedWinCeremonyProps: IAnim3DWinCeremonyProps = {
  layerName: CoreLayer.WIN_UI,
  bigWinTiers: [
    {
      multiplierFrom: 0,
      multiplierTo: 25,
      i18nKey: '',
    },
    {
      multiplierFrom: 25,
      multiplierTo: 50,
      i18nKey: 'big_win',
    },
    {
      multiplierFrom: 50,
      multiplierTo: 100,
      i18nKey: 'super_win',
    },
    {
      multiplierFrom: 100,
      multiplierTo: 200,
      i18nKey: 'mega_win',
    },
    {
      multiplierFrom: 200,
      multiplierTo: 500,
      i18nKey: 'ultra-win',
    },
    {
      multiplierFrom: 500,
      multiplierTo: 15000,
      i18nKey: 'aloha-win',
    },
    {
      multiplierFrom: 15000,
      multiplierTo: 15000,
      i18nKey: 'max-win',
    },
  ],
};
