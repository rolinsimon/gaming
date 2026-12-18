import type { Container } from 'pixi.js';

import { setXYNumberOneOrMany } from '@kumu/global/functions/set-xy-number-one-or-many';
import { Orientation } from '@kumu/global/orientation';
import { XYNumberOneOrMany } from '@kumu/global/types/one-or-many';

export const Resolution = {
  long: 1920,
  short: 1080,
} as const;

export interface LayoutBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ResponsiveLayout {
  position: {
    landscape: XYNumberOneOrMany;
    portrait: XYNumberOneOrMany;
  };
  scale: {
    landscape: XYNumberOneOrMany;
    portrait: XYNumberOneOrMany;
  };
  bounds: {
    landscape: LayoutBounds;
    portrait: LayoutBounds;
  };
}

export const defaultResponsiveLayout: ResponsiveLayout = {
  position: {
    landscape: { x: Resolution.long * 0.5, y: Resolution.short * 0.5 },
    portrait: { x: Resolution.short * 0.5, y: Resolution.long * 0.5 },
  },
  scale: {
    landscape: { x: 1, y: 1 },
    portrait: { x: 1, y: 1 },
  },
  bounds: {
    landscape: { x: 0, y: 0, width: Resolution.long, height: Resolution.short },
    portrait: { x: 0, y: 0, width: Resolution.short, height: Resolution.long },
  },
};

export function applyResponsiveLayout(
  target: Container,
  layout: Partial<ResponsiveLayout> = {},
): void {
  const position = layout.position ?? defaultResponsiveLayout.position;
  const scale = layout.scale ?? defaultResponsiveLayout.scale;
  const bounds = layout.bounds ?? defaultResponsiveLayout.bounds;

  target.landscape.bounds =
    bounds.landscape ?? defaultResponsiveLayout.bounds.landscape;
  target.portrait.bounds =
    bounds.portrait ?? defaultResponsiveLayout.bounds.portrait;

  setXYNumberOneOrMany(
    target.landscape.position,
    defaultResponsiveLayout.position.landscape,
  );
  setXYNumberOneOrMany(target.landscape.position, position.landscape);
  setXYNumberOneOrMany(
    target.portrait.position,
    defaultResponsiveLayout.position.portrait,
  );
  setXYNumberOneOrMany(target.portrait.position, position.portrait);

  setXYNumberOneOrMany(
    target.landscape.scale,
    defaultResponsiveLayout.scale.landscape,
  );
  setXYNumberOneOrMany(target.landscape.scale, scale.landscape);
  setXYNumberOneOrMany(
    target.portrait.scale,
    defaultResponsiveLayout.scale.portrait,
  );
  setXYNumberOneOrMany(target.portrait.scale, scale.portrait);

  const current = target.orientation;
  target.orientation = Orientation.LANDSCAPE;
  target.orientation = Orientation.PORTRAIT;
  if (current === Orientation.LANDSCAPE || current === Orientation.PORTRAIT) {
    target.orientation = current;
  }
}

export function copyResponsiveLayout(from: Container, to: Container): void {
  to.landscape.position.copyFrom(from.landscape.position);
  to.landscape.scale.copyFrom(from.landscape.scale);
  to.portrait.position.copyFrom(from.portrait.position);
  to.portrait.scale.copyFrom(from.portrait.scale);
  if (from.landscape.bounds) {
    to.landscape.bounds = from.landscape.bounds;
  }
  if (from.portrait.bounds) {
    to.portrait.bounds = from.portrait.bounds;
  }

  const current = to.orientation;
  to.orientation = Orientation.LANDSCAPE;
  to.orientation = Orientation.PORTRAIT;
  if (current === Orientation.LANDSCAPE || current === Orientation.PORTRAIT) {
    to.orientation = current;
  }
}
