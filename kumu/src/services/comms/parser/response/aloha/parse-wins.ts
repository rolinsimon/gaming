import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuWaysWin } from '@kumu/services/comms/data/wins/kumu-ways-win';
import {
  KumuWinData,
  KumuWinDirection,
} from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { SC } from '@kumu/services/comms/schema/slot-clarity/sc-aloha-schema';

export interface DynaGameWinPacket extends SC.Packet {
  game_payout: DynaGameWin[];
}
export interface DynaGameWin {
  win: DynaWin;
  basePay: number;
  count: number;
  total: number;
}

export interface DynaWin {
  baseValue: number;
  count: number;
  direction: string;
  numOfWays: number;
  ofAKind: number;
  symbolChar: string;
  tag: string;
  spots: DynaWinSpot[];
}

export interface DynaWinSpot {
  inWin: boolean;
  position: SC.Position[];
  symbol: DynaSymbolCharOnly;
}

export interface DynaSymbolCharOnly {
  character: string;
  count: number;
}

export function parseWins(winPacket: SC.GameWin[]): KumuWinData[] {
  const wins: KumuWinData[] = [];

  winPacket.forEach((win: SC.GameWin) => {
    const waysWin = new KumuWaysWin();
    waysWin.direction =
      win.win.direction === 'right_to_left'
        ? KumuWinDirection.RIGHT_TO_LEFT
        : KumuWinDirection.LEFT_TO_RIGHT;
    waysWin.symbol = win.win.symbolChar;
    waysWin.ways = win.win.numOfWays;
    waysWin.ofAKind = win.win.ofAKind;

    const multi = win.payout?.multiplier || 1;
    waysWin.payout = {
      amount: win.total,
      multiplier: multi,
      rawPay: win.win.baseValue * (win.win.count || 1),
      groupCount: win.win.count,
    };

    waysWin.shouldCascade = true;
    const spots = win.win.spots;
    waysWin.positions = spots.map((spot) => {
      if (spot.position[0].boardType === 'moneybelt_board') {
        return {
          reelType: KumuReelType.BoosterBeltReel,
          reelIndex: spot.position[0].coord.x,
          symbolIndex: spot.position[0].coord.y - 11,
          symbolId: spot.symbol.character,
        };
      } else {
        return {
          reelType: KumuReelType.StandardReel,
          reelIndex: spot.position[0].coord.x,
          symbolIndex: spot.position[0].coord.y - 1,
          symbolId: spot.symbol.character,
        };
      }
    });

    wins.push(waysWin);
  });

  return wins;
}
