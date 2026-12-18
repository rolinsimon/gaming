import { KumuFreeSpin } from '@kumu/services/comms/data/kumu-free-spin';
import { KumuSpin } from '@kumu/services/comms/data/kumu-spin';
import { KumuWagerResponse } from '@kumu/services/comms/data/kumu-wager-response';
import { KumuFreeSpinRetrigger } from '@kumu/services/comms/data/wins/kumu-free-spin-retrigger';
import { KumuFreeSpinWin } from '@kumu/services/comms/data/wins/kumu-free-spin-win';

export const parseFreeSpinsData = (
  data: KumuWagerResponse,
  kumuSpin: KumuSpin,
  fsLeft?: number
): void => {
  const fsIndex = data.wager.spin.filter(
    (spin) => spin instanceof KumuFreeSpin
  ).length;

  const fsWins = data.wager.spin
    .map((spin) =>
      spin.wins.filter(
        (win) =>
          win instanceof KumuFreeSpinWin || win instanceof KumuFreeSpinRetrigger
      )
    )
    .flat();

  const totalFsAwarded = fsWins.reduce(
    (prev: number, curr: KumuFreeSpinWin) => prev + curr.freeSpinsAwarded,
    0
  );

  const awardedThisSpin =
    kumuSpin.getWinsOfType(KumuFreeSpinWin)[0]?.freeSpinsAwarded ||
    kumuSpin.getWinsOfType(KumuFreeSpinRetrigger)[0]?.freeSpinsAwarded ||
    0;

  kumuSpin.freeSpins.played = fsIndex;
  kumuSpin.freeSpins.total = totalFsAwarded;
  kumuSpin.freeSpins.awarded = awardedThisSpin;
  if (fsLeft === undefined) {
    kumuSpin.freeSpins.remaining = totalFsAwarded - fsIndex;
  } else {
    kumuSpin.freeSpins.remaining = fsLeft;
  }
};
