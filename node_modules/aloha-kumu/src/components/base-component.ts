import { DeepPartial } from '@kumu/global/types/deep-partial';
import { registry } from '@kumu/registry/registry';
import { EventsService } from '@kumu/services/events/events-service';
import { AssetLoaderEvent } from '@kumu/services/services-enums';
import { deepMerge } from '@kumu/utils';

/**
 * Describes what a component is comprised of
 */
abstract class AbstractComponent {
  public abstract scheduleInit(): void;
  public abstract init(): void | Promise<void>;
}

/**
 * Base class for custom or headless component implementations, such as HTML-based components.
 *
 * Pixi layer components extend {@link Component}.
 */
export class BaseComponent<T = object> extends AbstractComponent {
  protected defaultProperties: DeepPartial<T>;
  protected properties: T;
  protected initProps: DeepPartial<T>;
  private propsInitialized: boolean;
  /** EventsService {@link EventsService}*/
  protected eventsService: EventsService;

  constructor(props?: DeepPartial<T>) {
    super();
    this.initProps = props || {};
    this.propsInitialized = false;
  }

  /**
   * Update the current properties of an existing Component.
   * This is useful for when you just want to reconfigure the
   * behaviours of the Component by changing its parameters.
   *
   * It will assume to use its currently set properties unless
   * replacement props are provided.
   *
   * @param props - The props object (or Partial to override)
   */
  public updateProps(props?: DeepPartial<T>): void {
    this.properties = deepMerge(this.properties, props);
  }

  /**
   * Gets the current properties of the Component
   *
   * @readonly
   * @returns T
   */
  public getProps(): T {
    return this.properties;
  }

  /**
   * If this {@link BaseComponent} has a pre-requisite bundleId,
   * it will wait for that bundle to load before init, otherwise it
   * initialises immediately.
   *
   * This is called by the Components static class when registering a
   * {@link BaseComponent}
   *
   * @param bundleId - the pre-requisite bundleId
   */
  public scheduleInit(bundleId?: string): void {
    this.eventsService = registry.getService(EventsService);

    if (bundleId) {
      const handler = (id: string) =>
        this.bundleCompleteHandler(id, bundleId, handler);
      this.eventsService.router.on(AssetLoaderEvent.onBundleComplete, handler);
    } else {
      this.applyInitProps();
      void this.init();
    }
  }

  /**
   * Listens for load bundles that complete, if its the one we want,
   * then init the {@link BaseComponent}
   *
   * @param id - The id of the bundle that just completed
   * @param bundleId - The bundle id we want to have completed
   */
  protected bundleCompleteHandler(
    id: string,
    bundleId: string,
    handler: (id: string) => void,
  ): void {
    if (id === bundleId) {
      this.applyInitProps();
      void this.init();
      this.eventsService.router.off(AssetLoaderEvent.onBundleComplete, handler);
    }
  }

  /**
   * Init handler, this will be called automatically at the correct time
   * at runtime.
   */
  public init(): void | Promise<void> {
    this.applyInitProps();
  }

  protected applyInitProps(): void {
    if (this.propsInitialized) {
      return;
    }
    this.properties = deepMerge({}, this.defaultProperties, this.initProps);
    this.propsInitialized = true;
  }
}
