import { ClassType } from '@kumu/global/types/class-type';
import { registry } from '@kumu/registry/registry';

export class Classes {
  public static get<T>(string: string): ClassType<T> {
    return registry.getClass<T>(string);
  }

  public static register<T>(key: string, klass: ClassType<T>): void {
    registry.addClass(key, klass);
  }

  public static deregister(key: string): boolean {
    registry.removeClass(key);
    return true;
  }

  public static replaceRegister<T>(key: string, klass: ClassType<T>): void {
    registry.replaceClass(key, klass);
  }
}
