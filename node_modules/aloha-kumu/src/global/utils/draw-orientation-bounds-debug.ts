import { Container, Graphics } from "pixi.js";

import { Orientation } from "@kumu/global/orientation";

const DEBUG_LABEL = "OrientationBounds-Debug";

type BoundsDebugGraphic = Graphics & {
  __boundsDebug?: { color: number; alpha: number };
};

function darken(color: number): number {
  const r = Math.round(((color >> 16) & 0xff) * 0.5);
  const g = Math.round(((color >> 8) & 0xff) * 0.5);
  const b = Math.round((color & 0xff) * 0.5);
  return (r << 16) | (g << 8) | b;
}

/** Draw the active landscape or portrait bounds on the container. */
export function drawOrientationBoundsDebug(container: Container, color: number = 0x00ff00, alpha: number = 0.35): void {
  const bounds =
    container.orientation === Orientation.PORTRAIT
      ? container.portrait.bounds
      : container.landscape.bounds;
  if (!bounds) {
    return;
  }

  container.getChildByLabel(DEBUG_LABEL)?.destroy();

  const graphic = new Graphics({ label: DEBUG_LABEL })
    .rect(bounds.x, bounds.y, bounds.width, bounds.height)
    .fill({ color, alpha })
    .rect(bounds.x, bounds.y, bounds.width, bounds.height)
    .stroke({ width: 8, color: darken(color), alpha: 1 }) as BoundsDebugGraphic;
  graphic.__boundsDebug = { color, alpha };
  container.addChild(graphic);
}

/** Redraw an existing debug rect for whichever orientation is active. */
export function refreshOrientationBoundsDebug(container: Container): void {
  const existing = container.getChildByLabel(DEBUG_LABEL) as BoundsDebugGraphic | null;
  if (!existing?.__boundsDebug) {
    return;
  }
  const { color, alpha } = existing.__boundsDebug;
  drawOrientationBoundsDebug(container, color, alpha);
}
