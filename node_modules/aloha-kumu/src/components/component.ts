import { Container, Rectangle, Text } from 'pixi.js';

import { BaseComponent } from '@kumu/components/base-component';
import { IPixiOrientationLayerProps } from '@kumu/components/html/popup/popup-interfaces';
import {
  applyResponsiveLayout,
  ResponsiveLayout,
} from '@kumu/global/responsive-layout';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import { registry } from '@kumu/registry/registry';
import { OrientationState } from '@kumu/services/canvas/orientation';
import { CoreLayer, LayerService } from '@kumu/services/layer/layer-service';
import { GameSettingsEvent } from '@kumu/services/services-enums';
import { Log } from '@kumu/utils';

/**
 * Properties for a Pixi {@link Component}.
 */
export interface IBaseComponentProps {
  layerName: keyof typeof CoreLayer;
  hasOrientation?: boolean;
  layout?: Partial<ResponsiveLayout>;
}

export const layerPortrait = 'portrait-layer';
export const layerLandscape = 'landscape-layer';

/**
 * Pixi layer component.
 *
 * Mounts a `view` ({@link Container}) on the layer named by {@link IBaseComponentProps.layerName}.
 *
 * Custom or headless component implementations, such as HTML-based components, extend {@link BaseComponent}.
 */
export class Component<
  T extends IBaseComponentProps = IBaseComponentProps,
> extends BaseComponent<T> {
  public readonly view: Container;
  private portraitLayer: Container;
  private landscapeLayer: Container;

  constructor(view: Container, props?: DeepPartial<T>) {
    super(props);
    this.view = view;
    if (props?.hasOrientation) {
      this.addOrientationLayer();
    }

    if (props?.layout) {
      applyResponsiveLayout(
        this.view,
        props.layout as Partial<ResponsiveLayout>,
      );
    }
  }

  public init(): void {
    super.init();
    Log.i(`[${this.constructor.name}] init`);
    this.mountView();
  }

  /**
   * Landscape transform for this view. Children stay in local space.
   */
  public get landscape(): OrientationState {
    return this.view.landscape;
  }

  /**
   * Portrait transform for this view. Children stay in local space.
   */
  public get portrait(): OrientationState {
    return this.view.portrait;
  }

  protected mountView(): void {
    if (!this.view) {
      // headless component, no view to mount
      return;
    }

    const { layerName } = this.properties;
    const layer = registry.getService(LayerService).getLayer(layerName);

    if (!layer) {
      Log.throw(
        `[${this.constructor.name}] Layer '${layerName}' was not found.`,
      );
    }

    layer.addChild(this.view);
  }

  protected setBounds(area: Rectangle): void {
    this.view.boundsArea = area;
  }

  public destroy(): void {
    this.view.destroy();
  }

  public getOrientationLayers(): IPixiOrientationLayerProps {
    return {
      portrait: this.portraitLayer,
      landscape: this.landscapeLayer,
    };
  }

  public addOrientationLayer() {
    this.portraitLayer = new Container({ label: layerPortrait });
    this.view.addChild(this.portraitLayer);
    this.landscapeLayer = new Container({ label: layerLandscape });
    this.view.addChild(this.landscapeLayer);

    const mediaOrientation = window.matchMedia('(orientation: portrait)');
    mediaOrientation.addEventListener(
      'change',
      (event: MediaQueryListEvent) => {
        this.refreshOrientationLayer(event.matches);
      },
    );
    this.refreshOrientationLayer(mediaOrientation.matches);
  }

  public refreshOrientationLayer(isPortrait?: boolean) {
    if (!isPortrait) {
      isPortrait = window.matchMedia('(orientation: portrait)').matches;
    }
    if (isPortrait === true) {
      this.portraitLayer.visible = true;
      this.landscapeLayer.visible = false;
    } else {
      this.portraitLayer.visible = false;
      this.landscapeLayer.visible = true;
    }
    if (this.eventsService) {
      this.eventsService.router.emit(
        GameSettingsEvent.onRefreshOrientationLayer,
        isPortrait,
      );
      this.eventsService.router.emit(
        GameSettingsEvent.onRefreshPixiFullscreenCanvas,
      );
    }
  }

  public fitTextToArea(
    textObj: Text,
    area: {
      width: number;
      height: number;
    },
    baseFontSize: number = 50,
  ): number {
    textObj.style.wordWrapWidth = area.width;
    textObj.style.fontSize = baseFontSize;
    if (textObj.width > area.width || textObj.height > area.height) {
      return this.fitTextToArea(textObj, area, --baseFontSize);
    }

    return baseFontSize;
  }
}
