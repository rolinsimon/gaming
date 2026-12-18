import { IAnim3DWinCeremonyProps } from '@kumu/components/win-ceremony/3d/anim-3d-adapted-win-ceremony-props';
import { CoreLayer } from '@kumu/services/layer/layer-service';

export interface IChompWinCeremonyProps extends IAnim3DWinCeremonyProps {
  /** Seconds for a normal-win countup. */
  countupDuration: number;
  /** Seconds for the round-end countup up to the big-win threshold. */
  toThresholdDuration: number;
  /** Seconds for each tier segment of the Spine board countup. */
  tierSegmentDuration: number;
  /** Seconds the final amount holds before the countup or board leaves. */
  finalDelay: number;
}

/**
 * Index 0 is the band below the first big win. Every later index is a Spine
 * board tier, so the board tier is the index minus 1.
 */
export const chompWinCeremonyProps: IChompWinCeremonyProps = {
  layerName: CoreLayer.WIN_UI,
  bigWinTiers: [
    { multiplierFrom: 0, multiplierTo: 200, i18nKey: '' },
    { multiplierFrom: 200, multiplierTo: 500, i18nKey: 'big_win_uc' },
    { multiplierFrom: 500, multiplierTo: 1000, i18nKey: 'super_win_uc' },
    { multiplierFrom: 1000, multiplierTo: 2000, i18nKey: 'mega_win_uc' },
    { multiplierFrom: 2000, multiplierTo: 10000, i18nKey: 'epic_win_uc' },
    { multiplierFrom: 10000, multiplierTo: 100000, i18nKey: 'aloha_win_uc' },
    { multiplierFrom: 100000, multiplierTo: 100000, i18nKey: 'max_win_uc' },
  ],
  countupDuration: 0.8,
  toThresholdDuration: 1,
  tierSegmentDuration: 2,
  finalDelay: 1.2,
};
