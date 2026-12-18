import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuWagerResponse } from '@kumu/services/comms/data/kumu-wager-response';
import { KumuSymbolRewriteTransform } from '@kumu/services/comms/data/wins/kumu-symbol-rewrite-transform';
import { KumuTransformData } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { SC } from '@kumu/services/comms/schema/slot-clarity/sc-aloha-schema';

export function parseSymbolRewriteTransform(
  data: KumuWagerResponse,
  boardTransformData: SC.BoardTransformData
): KumuTransformData[] {
  const spin = data.wager.spin;
  if (spin.length === 0) {
    return;
  }

  const transforms: KumuTransformData[] = [];
  boardTransformData.transformDatas.forEach(
    (transformData: SC.TransformData) => {
      const symbolRemovalTransform = new KumuSymbolRewriteTransform();
      symbolRemovalTransform.symbolFrom =
        transformData.transformFrom.spot.symbol.character;
      symbolRemovalTransform.symbolTo =
        transformData.transformTo.spot.symbol.character;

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
            JSON.stringify(pos) ===
            JSON.stringify(symbolRemovalTransform.position)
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
        transforms.push(symbolRemovalTransform);
      }
    }
  );
  return transforms;
}
