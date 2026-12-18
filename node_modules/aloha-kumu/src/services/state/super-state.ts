import { ISuperStateProps } from '@kumu/services/services-interfaces';
import { State } from '@kumu/services/state/state';
import { Log, promiseChain } from '@kumu/utils';

export class SuperState<
  P extends ISuperStateProps = ISuperStateProps,
> extends State<P> {
  protected children: State[];
  protected waitingOnChildren: string[];

  constructor(props: P) {
    super(props);
    this.children = [];
  }

  public addChild(childState: State): void {
    this.children.push(childState);
  }

  public getChildren(): State[] {
    return this.children;
  }

  public async onEnter(): Promise<void> {
    Log.i(`[${this.properties.name}] onEnter`);

    const { sequential } = this.properties;

    this.waitingOnChildren = this.properties.children.map(
      (child) => child.name
    );

    if (sequential) {
      await promiseChain(this.children.map((child) => () => child.onEnter()));
    } else {
      await Promise.all(this.children.map((child) => child.onEnter()));
    }
  }

  public ready(name: string): void {
    Log.i(`[${this.properties.name}] Child State is ready`, name);
    this.waitingOnChildren.splice(this.waitingOnChildren.indexOf(name), 1);
    if (this.waitingOnChildren.length === 0) {
      this.complete();
    }
  }
}
