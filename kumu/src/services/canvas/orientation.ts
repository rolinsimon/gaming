import * as PIXI from "pixi.js";
import { Container } from "pixi.js";

import { Orientation } from "@kumu/global/orientation";
import { refreshOrientationBoundsDebug } from "@kumu/global/utils/draw-orientation-bounds-debug";


declare module "pixi.js" {
  interface Container {
    _orientation?: Orientation;
    get orientation(): Orientation | undefined;
    set orientation(value: Orientation | undefined);

    _landscape?: OrientationState;
    get landscape(): OrientationState;

    _portrait?: OrientationState;
    get portrait(): OrientationState;
  }
}

Object.defineProperty(PIXI.Container.prototype, "orientation", <ThisType<PIXI.Container>>{
  get() {
    return this._orientation;
  },
  set(value: Orientation) {
    this._orientation = value;

    if (this._landscape != null) {
      this._landscape.enabled = value === Orientation.LANDSCAPE;
    }

    if (this._portrait != null) {
      this._portrait.enabled = value === Orientation.PORTRAIT;
    }

    this.children.forEach((child: Container) => (child.orientation = value));
    refreshOrientationBoundsDebug(this);
  },
});

Object.defineProperty(PIXI.Container.prototype, "landscape", <ThisType<PIXI.Container>>{
  get() {
    if (this._landscape == null) {
      this._landscape = new OrientationState(this);
      this._landscape.enabled = this._orientation === Orientation.LANDSCAPE;
    }
    return this._landscape;
  },
});

Object.defineProperty(PIXI.Container.prototype, "portrait", <ThisType<PIXI.Container>>{
  get() {
    if (this._portrait == null) {
      this._portrait = new OrientationState(this);
      this._portrait.enabled = this._orientation === Orientation.PORTRAIT;
    }
    return this._portrait;
  },
});

{
  const original = PIXI.Container.prototype.addChild;
  PIXI.Container.prototype.addChild = function (...children: PIXI.Container[]) {
    children.forEach((child) => (child.orientation = this.orientation));
    return original.apply(this, children);
  };
}

{
  const original = PIXI.Container.prototype.addChildAt;
  PIXI.Container.prototype.addChildAt = function (
    child: PIXI.Container,
    index: number,
  ) {
    child.orientation = this.orientation;
    return original.apply(this, [child, index]);
  };
}

export class OrientationState {
  private _position: PIXI.ObservablePoint;
  private _scale: PIXI.ObservablePoint;
  private _bounds: PIXI.Rectangle | null = null;
  private _enabled = false;
  private _rotation = 0;
  private _visible = true;

  public get position(): PIXI.ObservablePoint {
    return this._position;
  }

  public set position(value: PIXI.PointData) {
    this._position.copyFrom(value);
  }

  public get scale(): PIXI.ObservablePoint {
    return this._scale;
  }

  public set scale(value: PIXI.PointData | number) {
    if (typeof value === "number") {
      this._scale.set(value);
    } else {
      this._scale.copyFrom(value);
    }
  }

  public get enabled(): boolean {
    return this._enabled;
  }

  public get bounds(): PIXI.Rectangle | null {
    return this._bounds;
  }

  public set bounds(
    value: { x: number; y: number; width: number; height: number } | null,
  ) {
    if (!value) {
      this._bounds = null;
      return;
    }
    if (!this._bounds) {
      this._bounds = new PIXI.Rectangle();
    }
    this._bounds.x = value.x;
    this._bounds.y = value.y;
    this._bounds.width = value.width;
    this._bounds.height = value.height;
    if (this._enabled) {
      this.writeBounds();
      this.writeScale();
    }
  }

  public set enabled(value: boolean) {
    this._enabled = value;

    if (this._enabled) {
      this.writeBounds();
      this.container.position.set(this._position.x, this._position.y);
      this.writeScale();
      this.container.rotation = this._rotation;
      this.container.visible = this._visible;
    }
  }

  public get rotation(): number {
    return this._rotation;
  }

  public set rotation(value: number) {
    this._rotation = value;
    if (this._enabled) {
      this.container.rotation = this._rotation;
    }
  }

  public get visible(): boolean {
    return this._visible;
  }

  public set visible(value: boolean) {
    this._visible = value;
    if (this._enabled) {
      this.container.visible = this._visible;
    }
  }

  constructor(private container: PIXI.Container) {
    const positionObserver = this.makeObserver((point) => {
      if (!this._enabled) {
        return;
      }
      this.container.position.set(point.x, point.y);
      this.writeScale();
    });
    this._position = new PIXI.ObservablePoint(positionObserver, 0, 0);

    const scaleObserver = this.makeObserver(() => this.writeScale());
    this._scale = new PIXI.ObservablePoint(scaleObserver, 1, 1);
  }

  /** Apply this orientation's bounds and pivot them at the rectangle center. */
  private writeBounds(): void {
    if (!this._bounds) {
      return;
    }
    if (!this.container.boundsArea) {
      this.container.boundsArea = new PIXI.Rectangle();
    }
    this.container.boundsArea.copyFrom(this._bounds);
    this.container.pivot.set(
      this._bounds.x + this._bounds.width * 0.5,
      this._bounds.y + this._bounds.height * 0.5,
    );
  }

  /**
   * Fit boundsArea inside the viewport, then apply the authored scale.
   * Scale 1 meets the limiting window edge. The other axis is centered.
   */
  private writeScale(): void {
    this.container.scale.set(this._scale.x, this._scale.y);
    this.fitBoundsInView();
  }

  private fitBoundsInView(): void {
    const area = this.container.boundsArea;
    if (!area || area.width === 0 || area.height === 0) {
      return;
    }
    const viewW = window.innerWidth;
    const viewH = window.innerHeight;
    if (viewW <= 0 || viewH <= 0) {
      return;
    }

    const authoredX = this._scale.x;
    const authoredY = this._scale.y;
    this.container.scale.set(1, 1);
    let bounds = this.container.getBounds();
    const fit = Math.min(viewW / bounds.width, viewH / bounds.height);
    if (Number.isFinite(fit) && fit > 0) {
      this.container.scale.set(authoredX * fit, authoredY * fit);
      bounds = this.container.getBounds();
    } else {
      this.container.scale.set(authoredX, authoredY);
      bounds = this.container.getBounds();
    }

    const dx = (viewW - bounds.width) / 2 - bounds.x;
    const dy = (viewH - bounds.height) / 2 - bounds.y;
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) {
      return;
    }

    const parent = this.container.parent;
    if (!parent) {
      this.container.position.x += dx;
      this.container.position.y += dy;
      return;
    }
    const origin = parent.toLocal(new PIXI.Point(0, 0));
    const shifted = parent.toLocal(new PIXI.Point(dx, dy));
    this.container.position.x += shifted.x - origin.x;
    this.container.position.y += shifted.y - origin.y;
  }

  private makeObserver(
    callback: (point: PIXI.ObservablePoint) => void,
  ): PIXI.Observer<PIXI.ObservablePoint> {
    return {
      _onUpdate: (point?: PIXI.ObservablePoint) => {
        if (this._enabled && point) {
          callback(point);
        }
      },
    };
  }
}

/**
 * Write the active orientation transform again. Resize changes the stage
 * position without changing orientation, so fitted scales must be remeasured.
 */
export function reapplyOrientation(container: PIXI.Container): void {
  const state =
    container.orientation === Orientation.LANDSCAPE
      ? container._landscape
      : container.orientation === Orientation.PORTRAIT
        ? container._portrait
        : undefined;

  if (state) {
    state.enabled = true;
  }

  refreshOrientationBoundsDebug(container);
  container.children.forEach((child) => reapplyOrientation(child));
}
