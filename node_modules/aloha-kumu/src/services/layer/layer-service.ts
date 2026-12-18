import { Container } from 'pixi.js';

import { AlohaCanvas } from '@kumu/core-enums';
import { registry } from '@kumu/registry/registry';
import { BaseService } from '@kumu/services/base-service';
import { CanvasService } from '@kumu/services/canvas/canvas-service';
import { EventsService } from '@kumu/services/events/events-service';
import { ILayerProps } from '@kumu/services/services-interfaces';

export const CoreLayer = {
  BACKGROUND: 'BACKGROUND',
  REEL_BACKING: 'REEL_BACKING',
  REELS: 'REELS',
  BELT: 'BELT',
  WILDS: 'WILDS',
  REEL_FRAME: 'REEL_FRAME',
  ANTICIPATION: 'ANTICIPATION',
  ANIMATIONS: 'ANIMATIONS',
  WIN_UI: 'WIN_UI',
} as const;

export interface LayerServiceProps {
  layers: Record<string, string>;
}

const defaultProps: LayerServiceProps = {
  layers: CoreLayer,
};

export class LayerService<
  T extends Record<string, string> & typeof CoreLayer = typeof CoreLayer,
  K = T[keyof T],
> extends BaseService<LayerServiceProps> {
  /** EventsService {@link EventsService}*/
  protected override readonly defaultProps: LayerServiceProps = defaultProps;
  protected canvasService: CanvasService;
  protected eventsService: EventsService;
  protected rootLayer: Container;
  protected readonly layers = new Map<K, Container>();

  constructor(props?: Partial<LayerServiceProps>) {
    super(props);
    this.rootLayer = new Container({ label: 'ROOT' });
  }

  public async init(): Promise<void> {
    await super.init();

    this.canvasService = registry.getService(CanvasService);
    this.eventsService = registry.getService(EventsService);

    Object.values(this.props.layers).forEach((name) => {
      const layer = new Container();
      layer.label = name;
      this.layers.set(name as K, layer);
    });

    const stage = registry
      .getService(CanvasService)
      .getStage(AlohaCanvas.canvasGame);
    stage.addChild(this.root());

    this.layers.forEach((container) => this.root().addChild(container));
  }

  public root(): Container {
    return this.rootLayer;
  }

  public getLayer(id: K | string): Container {
    return this.layers.get(id as K);
  }

  /**
   * Append named layers above the core stack. The canvas id matches the
   * game stage the root layer is already on. A repeated id is left as-is.
   */
  public addLayers(_canvas: AlohaCanvas, ...layerProps: ILayerProps[]): void {
    for (const props of layerProps) {
      const id = props.id as K;
      if (this.layers.has(id)) {
        continue;
      }
      const layer = new Container({
        label: props.id,
        ...props.pixiOptions,
      });
      this.layers.set(id, layer);
      this.root().addChild(layer);
    }
  }

  protected sortProps(...allProps: ILayerProps[]): ILayerProps[] {
    return allProps.sort((a, b) => a.index - b.index);
  }

  public recursiveSearchChildByLabel(
    container: Container,
    searchLabel: string,
  ): Container {
    let foundContainer: Container;

    if (container.children.length === 0) {
      return;
    }
    if (container.label === searchLabel) {
      foundContainer = container;
    } else {
      container.children.forEach((child) => {
        foundContainer = this.recursiveSearchChildByLabel(child, searchLabel);
      });
    }
    return foundContainer;
  }
}
