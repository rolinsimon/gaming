import { deepMerge } from "@kumu/utils";

/**
 * Describes what a service is comprised of
 */
abstract class AbstractService {
  public abstract init(): Promise<void>;
}

/**
 * The base class to manage Event and provide different services
 * like linking component's action to server
 */
export class BaseService<T extends {} = {}> extends AbstractService {
  protected readonly defaultProps!: T;
  protected readonly initProps: Partial<T>;
  protected props!: T;

  constructor(props?: Partial<T>) {
    super();
    this.initProps = props || {};
  }

  public async init(): Promise<void> {
    this.props = deepMerge({}, this.defaultProps, this.initProps);
  }
}
