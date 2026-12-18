import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuCascade } from '@kumu/services/comms/data/kumu-cascade';
import { KumuWagerResponse } from '@kumu/services/comms/data/kumu-wager-response';
import { SC } from '@kumu/services/comms/schema/slot-clarity/sc-aloha-schema';

export function parseCascades(
  data: KumuWagerResponse,
  cascadeCmds: {
    drops: SC.PacketTag[];
    transforms: SC.PacketTag[];
    outcomes: SC.PacketTag[];
  }
) {
  const kumuCascade = new KumuCascade();

  const mbOutcomes = cascadeCmds.outcomes.filter(
    (cmd) => cmd.packet.board_outcome?.boardType === 'moneybelt_board'
  );
  const boosterBeltOutcome: SC.BoardOutcomeData = (
    mbOutcomes[0].packet as SC.BoardOutcomePacket
  ).board_outcome;

  if (boosterBeltOutcome.boardType === 'moneybelt_board') {
    const mbReelDrop: SC.BoardDropData = cascadeCmds.drops
      .map((cmd) => (<SC.BoardDropPacket>cmd.packet).board_drop)
      .filter(
        (boardDrop) => boardDrop.moveData.boardType === 'moneybelt_board'
      )[0];

    boosterBeltOutcome.spotList.forEach((scSym, scIndex: number) => {
      if (!kumuCascade.reels[0]) {
        kumuCascade.reels[0] = {
          reelType: KumuReelType.BoosterBeltReel,
          reelIndex: 0,
          reelSet: mbReelDrop?.moveData.reelSetName,
          stopIndex: mbReelDrop?.moveData.reelStops[0],
          symbols: [],
        };
      }
      kumuCascade.reels[0].symbols[scIndex] = scSym.symbol.character;
    });
  }

  const stdOutcomes = cascadeCmds.outcomes.filter(
    (cmd) => cmd.packet.board_outcome?.boardType === 'sea_board'
  );
  const stdOutcome: SC.BoardOutcomeData = (
    stdOutcomes[0].packet as SC.BoardOutcomePacket
  ).board_outcome;

  const stdReelsDrop: SC.BoardDropData = cascadeCmds.drops
    .map((cmd) => (<SC.BoardDropPacket>cmd.packet).board_drop)
    .filter((boardDrop) => boardDrop.moveData.boardType === 'sea_board')[0];

  stdOutcome.spotList.forEach((scSym, scIndex: number) => {
    const reelIndex = Math.floor(scIndex / 4);
    const symbolIndex = scIndex % 4;
    if (!kumuCascade.reels[reelIndex + 1]) {
      kumuCascade.reels[reelIndex + 1] = {
        reelType: KumuReelType.StandardReel,
        reelIndex: reelIndex,
        reelSet: stdReelsDrop?.moveData.reelSetName,
        stopIndex: stdReelsDrop?.moveData.reelStops[reelIndex],
        symbols: [],
      };
    }
    kumuCascade.reels[reelIndex + 1].symbols[symbolIndex] =
      scSym.symbol.character;
  });

  data.wager.spin.push(kumuCascade);
}
