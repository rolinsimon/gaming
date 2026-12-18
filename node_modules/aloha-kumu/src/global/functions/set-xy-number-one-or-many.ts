import type { Point } from "pixi.js";

import { XYNumberOneOrMany } from "@kumu/global/types/one-or-many";

export const setXYNumberOneOrMany = ( target: Point, value: XYNumberOneOrMany ): void => {
  if (typeof value === "object") {
    if (value?.x !== undefined) {
      target.x = value?.x;
    }
    if (value?.y !== undefined) {
      target.y = value?.y;
    }
  }
  else if (typeof value === "number") {
    target.x = value;
    target.y = value;
  }
};
