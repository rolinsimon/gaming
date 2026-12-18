import { BaseService } from '@kumu/services/base-service';
import { ClassType } from '@kumu/global/types/class-type';
import { registry } from '@kumu/registry/registry';

export class Services {
  public static async init(): Promise<void> {
    await registry.initServices();
  }

  public static get<T extends BaseService>(serviceType: ClassType<T>): T {
    return registry.getService(serviceType);
  }

  public static register<T extends BaseService>(service: T): T {
    return registry.addService(service);
  }

  public static deregister<T extends BaseService>(
    serviceType: ClassType<T>
  ): boolean {
    registry.removeService(serviceType);
    return true;
  }
}
