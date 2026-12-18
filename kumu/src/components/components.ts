import { ClassType } from '../global/types/class-type';
import { BaseComponent } from '@kumu/components/base-component';
import { registry } from '@kumu/registry/registry';

/**
 * The `Components` static class, which manages the game components.
 *
 * A {@link Component} is a Pixi layer component.
 *
 * A {@link BaseComponent} is a custom or headless component, such as an HTML-based component.
 *
 * They are where animations and visual updates should
 * take place.
 */
export class Components {
  public static async init(): Promise<void> {
    registry.initComponents();
  }

  public static get<T extends BaseComponent<object>>(
    componentType: ClassType<T>
  ): T {
    return registry.getComponent(componentType);
  }

  public static destroy<T extends BaseComponent<object>>(
    componentType: ClassType<T>
  ): void {
    registry.removeComponent(componentType);
  }

  public static register<T extends BaseComponent<object>>(
    component: T,
    bundleId?: string
  ): T {
    return registry.addComponent(component, bundleId);
  }

  public static registerHeadless<T extends BaseComponent<object>>(
    component: T,
    bundleId?: string
  ): T {
    return registry.addComponent(component, bundleId);
  }
}
