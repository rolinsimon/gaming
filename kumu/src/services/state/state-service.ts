import { registry } from '@kumu/registry/registry';
import type { ClassType } from '@kumu/global/types/class-type';
import { BaseService } from '@kumu/services/base-service';
import { EventsService } from '@kumu/services/events/events-service';
import {
StateEventSuffix,
StateServiceEvent,
} from '@kumu/services/services-enums';
import {
IStateProps,
ISuperStateProps,
} from '@kumu/services/services-interfaces';
import { State } from '@kumu/services/state/state';
import { StateTransition } from '@kumu/services/state/state-transition';
import { SuperState } from '@kumu/services/state/super-state';
import { Log } from '@kumu/utils';

export class StateService extends BaseService {
  /** EventsService {@link EventsService}*/
  protected eventsService: EventsService;
  protected states: Map<string, State<IStateProps>>;
  protected stateTransitions: Map<string, StateTransition>;
  protected currentState: State<IStateProps>;
  protected started: boolean;
  protected afterBreakpointFunction: () => void;

  public init(): Promise<void> {
    this.eventsService = registry.getService(EventsService);
    this.states = new Map();
    this.stateTransitions = new Map();
    this.started = false;
    this.afterBreakpointFunction = null;
    return Promise.resolve();
  }

  public start(stateName: string): void {
    if (!this.started) {
      this.states.forEach((state: State<IStateProps>, name: string) => {
        if (name === stateName) {
          this.eventsService.router.emit(StateServiceEvent.onStart);
          this.enterState(state);
        }
      });
      if (!this.currentState) {
        Log.throw(`[StateService] No init state found!`);
      }
      this.started = true;
    }
  }

  public getCurrentState(): State<IStateProps> {
    return this.currentState;
  }

  public getAllStates(): Map<string, State<IStateProps>> {
    return this.states;
  }

  public getState(name: string): State<IStateProps> {
    if (this.states.has(name) === false) {
      let foundedChildState;
      this.states.forEach((state: State) => {
        if (state instanceof SuperState) {
          state.getChildren().forEach((childState: State) => {
            if (childState.name === name) {
              foundedChildState = childState;
            }
          });
        }
      });
      return foundedChildState;
    }
    return this.states.get(name);
  }

  public addStates(...props: (IStateProps | ISuperStateProps)[]): StateService {
    props.forEach((prop) => {
      if ('children' in prop) {
        this.mapSuperState(prop);
      } else {
        this.mapState(prop);
      }
    });
    return this;
  }

  public complete(): void {
    const transitionName = `${this.currentState.name}_${StateEventSuffix.onComplete}`;
    this.nextState(transitionName);
  }

  public skip(): void {
    const transitionName = `${this.currentState.name}_${StateEventSuffix.onSkip}`;
    this.nextState(transitionName);
  }

  public alternate(): void {
    const transitionName = `${this.currentState.name}_${StateEventSuffix.onAlternate}`;
    this.nextState(transitionName);
  }

  public custom(stateEvent: string): void {
    const transitionName = `${this.currentState.name}_${stateEvent}`;
    this.nextState(transitionName);
  }

  public error(message: string): void {
    Log.throw(`[StateService] ${message}`);
  }

  protected mapSuperState(props: ISuperStateProps): void {
    const { stateClass: StateClass }: { stateClass: ClassType<SuperState> } =
      props;
    const superState = new StateClass(props);
    props.children.forEach((childProps) => {
      childProps.superState = superState;
      childProps.isChild = true;
      const { stateClass: ChildStateClass } = childProps;
      const childState = new ChildStateClass(childProps);
      superState.addChild(childState);
    });
    this.states.set(superState.name, superState);

    Object.entries(props.transitions).forEach(([event, to]) =>
      this.mapTransition(props.name, event, to)
    );
  }

  protected mapState(props: IStateProps): void {
    props.isChild = false;
    const { stateClass: StateClass } = props;
    const state = new StateClass(props);
    this.states.set(state.name, state);

    Object.entries(props.transitions).forEach(([event, to]) =>
      this.mapTransition(props.name, event, to)
    );
  }

  protected mapTransition(
    from: string,
    event: string,
    to: string
  ): StateService {
    this.stateTransitions.set(
      `${from}_${event}`,
      new StateTransition(from, event, to)
    );
    return this;
  }

  protected nextState(transitionName: string): void {
    if (__DEBUG__ || __STAGING__) {
      if (
        this.currentState.getExitBreakpoint() === true &&
        this.afterBreakpointFunction === null
      ) {
        this.afterBreakpointFunction = () => {
          this.nextState(transitionName);
        };
        this.eventsService.router.emit(
          StateServiceEvent.onExitStateBreakpoint,
          this.currentState.name
        );
        return;
      }
    }
    this.eventsService.router.emit(
      StateServiceEvent.onTransitionStart,
      transitionName
    );
    this.currentState.onExit().then(() => {
      this.eventsService.router.emit(
        StateServiceEvent.onExitState,
        this.currentState.name
      );
      if (this.stateTransitions.has(transitionName)) {
        const transition = this.stateTransitions.get(transitionName);
        const { from, event, to } = transition;
        if (this.states.has(transition.to)) {
          Log.i(`[StateService] '${from}' -> ${event} -> '${to}'`);
          const nextState = this.states.get(transition.to);
          this.enterState(nextState).then(() => {
            this.eventsService.router.emit(
              StateServiceEvent.onTransitionComplete,
              transitionName
            );
          });
        }
      } else {
        Log.throw(`[StateService] Transition invalid: '${transitionName}'`);
      }
    });
  }

  protected async enterState(state: State<IStateProps>): Promise<void> {
    if (__DEBUG__ || __STAGING__) {
      if (
        state.getEnterBreakpoint() === true &&
        this.afterBreakpointFunction === null
      ) {
        this.afterBreakpointFunction = () => {
          this.enterState(state);
        };
        this.eventsService.router.emit(
          StateServiceEvent.onEnterStateBreakpoint,
          state.name
        );
        return;
      }
    }
    this.currentState = state;
    this.eventsService.router.emit(
      StateServiceEvent.onEnterState,
      this.currentState.name
    );
    this.currentState.onEnter().then(() => {
      return Promise.resolve();
    });
    if (this.currentState.isEnd()) {
      this.eventsService.router.emit(
        StateServiceEvent.onEnd,
        this.currentState.name
      );
    }
  }

  public callAfterBreakpointFunction(): void {
    if (__DEBUG__ || __STAGING__) {
      if (typeof this.afterBreakpointFunction === 'function') {
        this.afterBreakpointFunction();
        this.afterBreakpointFunction = null;
      }
    }
  }
}
