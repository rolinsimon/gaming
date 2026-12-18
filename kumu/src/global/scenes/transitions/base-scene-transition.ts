import { Container } from 'pixi.js';

import { IBaseSceneProps } from '@kumu/global/global-interfaces';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import { deepMerge } from '@kumu/utils';

/**
 * Base classe for transition animation
 */
export class BaseSceneTransition<T extends IBaseSceneProps = IBaseSceneProps> {
  /** Container to animation */
  protected container: Container | HTMLElement;
  /** Default properties */
  protected defaultProperties: T;
  /** Properties */
  protected properties: T;
  /** HTML original display */
  protected htmlOriginDisplay: string;

  constructor(container: Container | HTMLElement) {
    this.container = container;
    if (this.container instanceof HTMLElement) {
      this.htmlOriginDisplay = window
        .getComputedStyle(this.container)
        .getPropertyValue('display');
    }
    this.properties = deepMerge({}, this.defaultProperties);
  }

  /**
   * Set new properties
   * @param props - New properties
   */
  public setProps(props: DeepPartial<T>): void {
    this.properties = deepMerge({}, this.properties, props);
  }

  /**
   * Start Play animation
   * @returns Promise resolving at the end of animation
   */
  public async play(): Promise<void> {
    return new Promise((resolve: (value?: void) => void) => {
      resolve();
    });
  }
}
