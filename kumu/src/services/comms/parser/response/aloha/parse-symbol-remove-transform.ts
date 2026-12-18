import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuWagerResponse } from '@kumu/services/comms/data/kumu-wager-response';
import { KumuSymbolRemovalTransform } from '@kumu/services/comms/data/wins/kumu-symbol-removal-transform';
import { KumuRemoveData } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { SC } from '@kumu/services/comms/schema/slot-clarity/sc-aloha-schema';

export function parseSymbolRemoveTransform(
  data: KumuWagerResponse,
  boardTransformData: SC.BoardTransformData
): KumuRemoveData[] {
  const spin = data.wager.spin;
  if (spin.length === 0) {
    return;
  }

  const removes: KumuRemoveData[] = [];
  boardTransformData.transformDatas.forEach(
    (transformData: SC.TransformData) => {
      const symbolRemovalTransform = new KumuSymbolRemovalTransform();
      symbolRemovalTransform.symbol =
        transformData.transformFrom.spot.symbol.character;

      const spot = transformData.transformFrom.spot;
      if (spot.position[0].boardType === 'moneybelt_board') {
        symbolRemovalTransform.position = {
          reelType: KumuReelType.BoosterBeltReel,
          reelIndex: spot.position[0].coord.x,
          symbolIndex: spot.position[0].coord.y - 11,
        };
      } else {
        symbolRemovalTransform.position = {
          reelType: KumuReelType.StandardReel,
          reelIndex: spot.position[0].coord.x,
          symbolIndex: spot.position[0].coord.y - 1,
        };
      }

      let alreadyInWin: boolean = false;
      data.getLastSpin().wins.forEach((win) => {
        win.positions.forEach((pos) => {
          if (
            pos.reelType === symbolRemovalTransform.position.reelType &&
            pos.reelIndex === symbolRemovalTransform.position.reelIndex &&
            pos.symbolIndex === symbolRemovalTransform.position.symbolIndex
          ) {
            alreadyInWin = true;
            return;
          }
        });
        if (alreadyInWin === true) {
          return;
        }
      });
      if (alreadyInWin === false) {
        removes.push(symbolRemovalTransform);
      }
    }
  );
  return removes;
}
