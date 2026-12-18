import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuFreeSpin } from '@kumu/services/comms/data/kumu-free-spin';
import { KumuSpin } from '@kumu/services/comms/data/kumu-spin';
import { KumuWagerResponse } from '@kumu/services/comms/data/kumu-wager-response';
import { KumuFreeSpinRetrigger } from '@kumu/services/comms/data/wins/kumu-free-spin-retrigger';
import { KumuFreeSpinWin } from '@kumu/services/comms/data/wins/kumu-free-spin-win';
import { KumuReelData } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { SC } from '@kumu/services/comms/schema/slot-clarity/sc-aloha-schema';

export function parseSpin(
  data: KumuWagerResponse,
  spinCmds: {
    spins: SC.PacketTag[];
    outcomes: SC.PacketTag[];
  },
  SpinClass = KumuSpin,
  fsLeft?: number
) {
  const kumuSpin = new SpinClass();

  if (SpinClass === KumuFreeSpin) {
    const fsSpin = kumuSpin as KumuFreeSpin;
    const fsIndex = data.wager.spin.filter(
      (spin) => spin instanceof KumuFreeSpin
    ).length;

    const fsWins = data.wager.spin
      .map((spin) =>
        spin.wins.filter(
          (win) =>
            win instanceof KumuFreeSpinWin ||
            win instanceof KumuFreeSpinRetrigger
        )
      )
      .flat();

    const fsAwarded = fsWins.reduce(
      (prev: number, curr: KumuFreeSpinWin) => prev + curr.freeSpinsAwarded,
      0
    );

    fsSpin.freeSpins.index = fsIndex;
    fsSpin.freeSpins.played = fsIndex;
    fsSpin.freeSpins.awarded = fsAwarded;
    fsSpin.freeSpins.total = fsAwarded;
    if (fsLeft === undefined) {
      fsSpin.freeSpins.remaining =
        fsAwarded === 0 ? 0 : fsAwarded - fsIndex - 1;
    } else {
      fsSpin.freeSpins.remaining = fsLeft;
    }
  }

  spinCmds.spins.forEach((boardSpin: SC.PacketTag) => {
    const { boardType, reelSetName, reelStops } =
      boardSpin.packet.board_spin.moveData;

    reelStops.forEach((stop, reelIndex) => {
      const kumuReel: KumuReelData = {
        reelType:
          boardType === 'moneybelt_board'
            ? KumuReelType.BoosterBeltReel
            : KumuReelType.StandardReel,
        reelIndex: reelIndex,
        reelSet: reelSetName,
        stopIndex: stop,
        symbols: [],
      };
      kumuSpin.reels.push(kumuReel);
    });

    const boosterBeltOutcome: SC.BoardOutcomeData = (
      spinCmds.outcomes[0].packet as SC.BoardOutcomePacket
    ).board_outcome;
    const standardReelOutcome: SC.BoardOutcomeData = (
      spinCmds.outcomes[1].packet as SC.BoardOutcomePacket
    ).board_outcome;

    if (boardType === 'moneybelt_board') {
      boosterBeltOutcome.spotList.forEach((scSym, scIndex) => {
        kumuSpin.reels[0].symbols[scIndex] = scSym.symbol.character;
      });
    } else if (boardType === 'sea_board') {
      standardReelOutcome.spotList.forEach((scSym, scIndex) => {
        const reelIndex = Math.floor(scIndex / 4);
        const symbolIndex = scIndex % 4;
        kumuSpin.reels[reelIndex + 1].symbols[symbolIndex] =
          scSym.symbol.character;
      });
    }
  });

  data.wager.spin.push(kumuSpin);
}
