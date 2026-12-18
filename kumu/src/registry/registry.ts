import { BaseComponent } from '@kumu/components/base-component';
import { Component } from '@kumu/components/component';
import { ClassType } from '@kumu/global/types/class-type';
import { BaseService } from '@kumu/services/base-service';
import { Log, promiseChain } from '@kumu/utils';

interface ComponentRegistryEntry<
  T extends BaseComponent<object> = BaseComponent<object>,
> {
  component: T;
  bundleId?: string;
}

class Registry {
  protected classes: Map<string, ClassType<unknown>>;
  protected services: BaseService[];
  protected components: ComponentRegistryEntry[];
  protected serviceWaiters: Map<
    ClassType<BaseService>,
    ((service: BaseService) => void)[]
  >;
  protected componentWaiters: Map<
    ClassType<BaseComponent<object>>,
    ((component: BaseComponent<object>) => void)[]
  >;

  constructor() {
    this.classes = new Map();
    this.services = [];
    this.components = [];
    this.serviceWaiters = new Map();
    this.componentWaiters = new Map();
  }

  public async initServices(): Promise<void> {
    await promiseChain(this.services.map((service) => () => service.init()));
  }

  public initComponents(): void {
    this.components.forEach((entry) =>
      entry.component.scheduleInit(entry.bundleId)
    );
  }

  /**
   * CLASSES REGISTRY
   */

  public addClass<T>(name: string, Class: ClassType<T>): Registry {
    if (this.classes.has(name)) {
      Log.throw(`[Registry] Class ${name} already exists`);
    }
    this.classes.set(name, Class);
    return this;
  }

  public removeClass(name: string): Registry {
    if (!this.classes.has(name)) {
      Log.throw(`[Registry] Class ${name} not found`);
    }
    this.classes.delete(name);
    return this;
  }

  public replaceClass<T>(name: string, Class: ClassType<T>): Registry {
    if (this.classes.has(name)) {
      this.classes.delete(name);
    }
    return this.addClass(name, Class);
  }

  public getClass<T>(name: string): ClassType<T> {
    if (!this.classes.has(name)) {
      Log.throw(`[Registry] Class ${name} not found`);
    }
    return this.classes.get(name) as ClassType<T>;
  }

  public hasClass(name: string): boolean {
    return this.classes.has(name);
  }

  /**
   * SERVICES REGISTRY
   */

  public addService<T extends BaseService>(service: T): T {
    const existing = this.services.find(
      (entry) => service instanceof (entry.constructor as ClassType<T>)
    );
    if (existing) {
      Log.throw(`[Registry] Service ${service.constructor.name} already exists`);
    }
    this.services.push(service);
    this.resolveServiceWaiters(service);
    return service;
  }

  public removeService<T extends BaseService>(
    serviceType: ClassType<T>
  ): Registry {
    const index = this.services.findIndex(
      (service) => service instanceof serviceType
    );
    if (index === -1) {
      Log.throw(`[Registry] Service ${serviceType.name} not found`);
    }
    this.services.splice(index, 1);
    return this;
  }

  public getService<T extends BaseService>(serviceType: ClassType<T>): T {
    const service = this.services.find(
      (entry) => entry instanceof serviceType
    );
    if (!service) {
      Log.throw(`[Registry] Service ${serviceType.name} not found`);
    }
    return service as T;
  }

  public hasService<T extends BaseService>(serviceType: ClassType<T>): boolean {
    return this.services.some((entry) => entry instanceof serviceType);
  }

  public waitForService<T extends BaseService>(
    serviceType: ClassType<T>
  ): Promise<T> {
    const service = this.services.find((entry) => entry instanceof serviceType);
    if (service) {
      return Promise.resolve(service as T);
    }

    return new Promise<T>((resolve) => {
      const waiters =
        this.serviceWaiters.get(serviceType as ClassType<BaseService>) || [];
      waiters.push((service) => resolve(service as T));
      this.serviceWaiters.set(
        serviceType as ClassType<BaseService>,
        waiters
      );
    });
  }

  public replaceService<T extends BaseService>(service: T): T {
    const index = this.services.findIndex(
      (entry) => service instanceof (entry.constructor as ClassType<BaseService>)
    );
    if (index === -1) {
      Log.throw(`[Registry] Service ${service.constructor.name} not found`);
    }
    this.services.splice(index, 1, service);
    this.resolveServiceWaiters(service);
    return service;
  }

  /**
   * COMPONENTS REGISTRY
   */

  public addComponent<T extends BaseComponent<object>>(
    component: T,
    bundleId?: string
  ): T {
    const existing = this.components.find(
      (entry) =>
        component instanceof
        (entry.component.constructor as ClassType<BaseComponent<object>>)
    );
    if (existing) {
      Log.throw(
        `[Registry] Component ${component.constructor.name} already exists`
      );
    }
    this.components.push({ component, bundleId });
    this.resolveComponentWaiters(component);
    return component;
  }

  public removeComponent<T extends BaseComponent<object>>(
    componentType: ClassType<T>
  ): Registry {
    const index = this.components.findIndex(
      (entry) => entry.component instanceof componentType
    );
    if (index === -1) {
      Log.throw(`[Registry] Component ${componentType.name} not found`);
    }
    const [entry] = this.components.splice(index, 1);
    if (entry.component instanceof Component) {
      entry.component.destroy();
    }
    return this;
  }

  public replaceComponent<T extends BaseComponent<object>>(
    component: T,
    bundleId?: string
  ): T {
    const index = this.components.findIndex(
      (entry) =>
        component instanceof
        (entry.component.constructor as ClassType<BaseComponent<object>>)
    );
    if (index === -1) {
      Log.throw(`[Registry] Component ${component.constructor.name} not found`);
    }
    const existing = this.components[index];
    if (existing.component instanceof Component) {
      existing.component.destroy();
    }
    this.components.splice(index, 1, {
      component,
      bundleId: bundleId ?? existing.bundleId,
    });
    this.resolveComponentWaiters(component);
    return component;
  }

  public getComponent<T extends BaseComponent<object>>(
    componentType: ClassType<T>
  ): T {
    const entry = this.components.find(
      (entry) => entry.component instanceof componentType
    );
    if (!entry) {
      Log.throw(`[Registry] Component ${componentType.name} not found`);
    }
    return entry.component as T;
  }

  public hasComponent<T extends BaseComponent<object>>(
    componentType: ClassType<T>
  ): boolean {
    return this.components.some(
      (entry) => entry.component instanceof componentType
    );
  }

  public waitForComponent<T extends BaseComponent<object>>(
    componentType: ClassType<T>
  ): Promise<T> {
    const entry = this.components.find(
      (entry) => entry.component instanceof componentType
    );
    if (entry) {
      return Promise.resolve(entry.component as T);
    }

    return new Promise<T>((resolve) => {
      const waiters =
        this.componentWaiters.get(
          componentType as ClassType<BaseComponent<object>>
        ) || [];
      waiters.push((component) => resolve(component as T));
      this.componentWaiters.set(
        componentType as ClassType<BaseComponent<object>>,
        waiters
      );
    });
  }

  private resolveServiceWaiters(service: BaseService): void {
    this.serviceWaiters.forEach((waiters, serviceType) => {
      if (service instanceof serviceType) {
        waiters.forEach((resolve) => resolve(service));
        this.serviceWaiters.delete(serviceType);
      }
    });
  }

  private resolveComponentWaiters(component: BaseComponent<object>): void {
    this.componentWaiters.forEach((waiters, componentType) => {
      if (component instanceof componentType) {
        waiters.forEach((resolve) => resolve(component));
        this.componentWaiters.delete(componentType);
      }
    });
  }
}

export const registry = new Registry();
