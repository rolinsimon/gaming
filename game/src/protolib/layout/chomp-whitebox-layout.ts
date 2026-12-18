import { Vector3 } from '@babylonjs/core/Maths/math.vector';

import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuSymbolPosition } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';

/** 2 m symbols with a 0.2 m gap. */
export const PROTO_SYMBOL_SIZE = 2;
export const PROTO_SYMBOL_DEPTH = 0.15;
export const PROTO_SYMBOL_PITCH = 2.2;
export const PROTO_GROUND_SIZE = 40;

/** Window-relative symbolIndex 0 is the top row. */
export const PROTO_STANDARD_ROWS_Y = [7.7, 5.5, 3.3] as const;
/** Half a cell past reel 2 so the column clears the garland. */
export const PROTO_BELT_X = PROTO_SYMBOL_PITCH * 2.5;
/**
 * Five visible belt stops. Index 0 is the top; index 2 is the station,
 * level with the middle row of the 3×3.
 */
export const protoBeltRowY = (symbolIndex: number): number =>
  PROTO_STANDARD_ROWS_Y[1] + PROTO_SYMBOL_PITCH * (2 - symbolIndex);

export const PROTO_BELT_ROWS_Y = [
  protoBeltRowY(0),
  protoBeltRowY(1),
  protoBeltRowY(2),
  protoBeltRowY(3),
  protoBeltRowY(4),
] as const;

export const PROTO_CAMERA_TARGET = new Vector3(PROTO_SYMBOL_PITCH * 0.7, 5, 0);
export const PROTO_CAMERA_RADIUS = 16;
/** ArcRotate: alpha π/2 places the camera on +Z, facing the fronts of the 2 m symbols. */
export const PROTO_CAMERA_ALPHA = Math.PI / 2;
export const PROTO_CAMERA_BETA = 1.42;
export const PROTO_CAMERA_FOV = 0.9;

/** Past the belt so the playfield camera does not already show the wheel. */
export const PROTO_WHEEL_X = PROTO_BELT_X + 8;
export const PROTO_WHEEL_Y = PROTO_STANDARD_ROWS_Y[1];
export const PROTO_WHEEL_Z = 0;
export const PROTO_WHEEL_RADIUS = 2.4;
export const PROTO_CAMERA_WHEEL_TARGET = new Vector3(
  PROTO_WHEEL_X,
  PROTO_WHEEL_Y,
  0
);
export const PROTO_CAMERA_WHEEL_RADIUS = 12;

/** 2D reel cell size, matching Chomp reel props. */
export const PIXELS_PER_CELL = 128;
export const WORLD_PER_CELL = PROTO_SYMBOL_PITCH;

/**
 * Bank containers from chomp-reels-props. Event x/y is reel.x + symbol.x,
 * so add these to reach the same layer space as PIXEL_ORIGIN.
 */
export const STANDARD_REELS_PIXEL_OFFSET = { x: 256, y: 0 };
export const BOOSTER_BELT_REELS_PIXEL_OFFSET = { x: 704, y: 0 };

/**
 * Layer-space center of the 3×3 (standard reel 1, window 1).
 * Belt station (window cell 2) is the same Y, half a cell past reel 2.
 */
export const PIXEL_ORIGIN = { x: 384, y: 256 };
/** World-space center of the 3×3. */
export const WORLD_ORIGIN = new Vector3(0, PROTO_STANDARD_ROWS_Y[1], 0);

/** Standard symbols stay in the 3×3 band so they do not cross the belt. */
export const STANDARD_PLAYFIELD_Y = { min: 2.2, max: 8.8 };
/** Belt symbols stay in the right-hand column. */
export const BELT_PLAYFIELD_X = { min: 4.4, max: 6.6 };
/** Belt symbols stay in the five visible slots. Parked cascade symbols sit off this band. */
export const BELT_PLAYFIELD_Y = {
  min: protoBeltRowY(4) - PROTO_SYMBOL_PITCH / 2,
  max: protoBeltRowY(0) + PROTO_SYMBOL_PITCH / 2,
};

/** Inner mouth opening around the 3×3. Belt stays outside this frame. */
export const PROTO_MASK_INNER = {
  left: -PROTO_SYMBOL_PITCH * 1.5,
  right: PROTO_SYMBOL_PITCH * 1.5,
  top: PROTO_STANDARD_ROWS_Y[0] + PROTO_SYMBOL_PITCH / 2,
  bottom: PROTO_STANDARD_ROWS_Y[2] - PROTO_SYMBOL_PITCH / 2,
} as const;
export const PROTO_MASK_CHEEK_WIDTH = 0.8;
export const PROTO_MASK_BROW_HEIGHT = 1.15;
export const PROTO_MASK_JAW_HEIGHT = 0.38;
export const PROTO_MASK_CROWN_HEIGHT = 1.15;
export const PROTO_MASK_DEPTH = 1.2;
export const PROTO_MASK_MOUTH_CENTER_Y =
  (PROTO_MASK_INNER.top + PROTO_MASK_INNER.bottom) / 2;
  export const PROTO_WIN_VALUE_Y = PROTO_MASK_MOUTH_CENTER_Y - 1;
export const PROTO_HEADDRESS_Y =
  PROTO_MASK_INNER.top + PROTO_MASK_BROW_HEIGHT + PROTO_MASK_CROWN_HEIGHT / 2;

/** Nine necklace tokens under the 3×3 (Free Spins Trail). */
export const PROTO_GARLAND_TOKEN_COUNT = 9;
export const PROTO_GARLAND_TOKEN_RADIUS = 0.3;
export const PROTO_GARLAND_Y = 1.65;
export const PROTO_GARLAND_SPAN_X = PROTO_SYMBOL_PITCH * 3.2;
export const PROTO_GARLAND_SAG = 0.38;

/**
 * Map ReelsComponent event pixels (reel.x + symbol.x) onto the whitebox.
 * X grows right; Y grows up, opposite Pixi (down the strip).
 */
export const pixiPixelsToWorld = (
  eventX: number,
  eventY: number,
  reelType: KumuReelType
): Vector3 => {
  const offset =
    reelType === KumuReelType.BoosterBeltReel
      ? BOOSTER_BELT_REELS_PIXEL_OFFSET
      : STANDARD_REELS_PIXEL_OFFSET;
  const layoutX = eventX + offset.x;
  const layoutY = eventY + offset.y;
  const worldX =
    ((layoutX - PIXEL_ORIGIN.x) / PIXELS_PER_CELL) * WORLD_PER_CELL;
  const worldY =
    WORLD_ORIGIN.y -
    ((layoutY - PIXEL_ORIGIN.y) / PIXELS_PER_CELL) * WORLD_PER_CELL;
  return new Vector3(worldX, worldY, 0);
};

export const isOnWhiteboxPlayfield = (
  reelType: KumuReelType,
  world: Vector3
): boolean => {
  if (reelType === KumuReelType.BoosterBeltReel) {
    return (
      world.x >= BELT_PLAYFIELD_X.min &&
      world.x <= BELT_PLAYFIELD_X.max &&
      world.y >= BELT_PLAYFIELD_Y.min &&
      world.y <= BELT_PLAYFIELD_Y.max
    );
  }
  return (
    world.y >= STANDARD_PLAYFIELD_Y.min && world.y <= STANDARD_PLAYFIELD_Y.max
  );
};

export const protoWhiteboxCellKey = (position: KumuSymbolPosition): string =>
  `${position.reelType}:${position.reelIndex}:${position.symbolIndex}`;

export const getProtoGarlandTokenPosition = (index: number): Vector3 => {
  const last = Math.max(PROTO_GARLAND_TOKEN_COUNT - 1, 1);
  const t = index / last;
  return new Vector3(
    (t - 0.5) * PROTO_GARLAND_SPAN_X,
    PROTO_GARLAND_Y - Math.sin(Math.PI * t) * PROTO_GARLAND_SAG,
    0
  );
};

export const getWhiteboxCellPosition = (
  position: KumuSymbolPosition
): Vector3 => {
  if (position.reelType === KumuReelType.BoosterBeltReel) {
    return new Vector3(
      PROTO_BELT_X,
      protoBeltRowY(position.symbolIndex),
      0
    );
  }

  return new Vector3(
    (position.reelIndex - 1) * PROTO_SYMBOL_PITCH,
    PROTO_STANDARD_ROWS_Y[position.symbolIndex] ?? PROTO_STANDARD_ROWS_Y[0],
    0
  );
};
