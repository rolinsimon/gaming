import { Container } from 'pixi.js';

import { BaseSceneTransition } from '@kumu/global/scenes/transitions/base-scene-transition';
import { IKumuSceneProps } from '@kumu/global/global-interfaces';

/**
 * Classe to manage PIXI scene for animation IN and OUT
 */
export class KumuScene extends Container {
  /** Transition IN and OUT */
  protected transitions: { in: BaseSceneTransition; out: BaseSceneTransition };
  constructor(props?: IKumuSceneProps) {
    super(props);

    if (props.transitions) {
      if (props.transitions.in) {
        const { in: inProps } = props.transitions;
        const { transitionClass: InClass } = inProps;
        const inTransition = new InClass(this);
        inTransition.setProps(inProps.props);
        this.transitions.in = inTransition;
      }
      if (props.transitions.out) {
        const { out: outProps } = props.transitions;
        const { transitionClass: OutClass } = outProps;
        const outTransition = new OutClass(this);
        outTransition.setProps(outProps.props);
        this.transitions.out = outTransition;
      }
    }
  }

  /**
   * Start the transition IN
   * @returns Promise resolving at the end of animation
   */
  public async transitionIn(): Promise<void> {
    if (this.transitions.in) {
      return this.transitions.in.play();
    } else {
      Promise.resolve();
    }
  }

  /**
   * Start the transition OUT
   * @returns Promise resolving at the end of animation
   */
  public async transitionOut(): Promise<void> {
    if (this.transitions.out) {
      return this.transitions.out.play();
    } else {
      Promise.resolve();
    }
  }
}
