import { IBaseReelProps } from '@kumu/components/reels/reels-props';
import { BaseReel } from '@kumu/components/reels/reels/base/base-reel';
import { StandardReel } from '@kumu/components/reels/reels/standard/standard-reel';
import { ReelState } from '@kumu/components/reels/state/reel-state';
import { ReelStateTransition } from '@kumu/components/reels/state/reel-state-transition';
import { SpinMachine } from '@kumu/components/reels/state/spin-machine';
import { registry } from '@kumu/registry/registry';
import { EventsService } from '@kumu/services/events/events-service';
import {
ReelStateEventSuffix,
SpinReelStatesEvent,
} from '@kumu/services/services-enums';
import { Log } from '@kumu/utils';

export class SpinReelStates<R extends BaseReel<IBaseReelProps> = StandardReel> {
  /** EventsService {@link EventsService}*/
  protected events: EventsService;
  protected spinMachine: SpinMachine;
  protected initState: string;
  protected reel: R;
  protected reelStates: Map<string, ReelState>;
  protected reelStateTransitions: Map<string, ReelStateTransition>;
  protected currentState: ReelState;
  protected initialised: boolean;
  protected starting: boolean;
  protected started: boolean;

  constructor(reel: R) {
    this.events = registry.getService(EventsService);
    this.reel = reel;
    this.reelStates = new Map();
    this.reelStateTransitions = new Map();
    this.initialised = false;
    this.starting = false;
    this.started = false;
  }

  public startSpin(): void {
    if (!this.initialised) {
      throw new Error(
        `[${this.reel.label}-States] Cannot start spin, init first.`
      );
    }
    this.starting = true;
    this.setStarted(false);
    this.events.router.emit(SpinReelStatesEvent.onStarting, this);
    void this.currentState.onComplete();
  }

  public setStarted(started: boolean = true): void {
    this.started = started;
    if (started) {
      this.events.router.emit(SpinReelStatesEvent.onStarted, this);
    }
  }

  public getStarted(): boolean {
    return this.started;
  }

  public inturrupt(): void {
    this.currentState.onInturrupt().then(() => {
      this.starting = false;
      this.setStarted(false);
      this.initialised = false;
      this.init(this.spinMachine, this.initState);
    });
  }

  public isSpinning(): boolean {
    return this.reel.isSpinning();
  }

  public getCurrentStateName(): string {
    return this.currentState.name;
  }

  public getReel(): R {
    return this.reel;
  }

  public init(spinMachine: SpinMachine, stateName: string): void {
    if (!this.initialised) {
      this.spinMachine = spinMachine;
      this.initState = stateName;
      // Log.d(`[${this.reel.label}-States] Starting`);
      this.reelStates.forEach((state: ReelState, name: string) => {
        if (name === stateName) {
          // Log.i(`[${this.reel.label}-States] Initialised at '${state.name}'`);
          this.enterState(state);
        }
      });
      if (!this.currentState) {
        // Log.throw(`[${this.reel.label}-States] No 'Init' state found!`);
      }
      this.initialised = true;
    }
  }

  public complete(): void {
    const transitionName = `${this.currentState.name}_${ReelStateEventSuffix.onComplete}`;
    this.nextState(transitionName);
  }

  public skip(): void {
    // Log.i(`[${this.reel.label}-States] Skip`, this.currentState.name);
    // TODO skip
    Log.w(`[${this.reel.label}-States] TODO handle skip`);
  }

  public alternate(): void {
    const transitionName = `${this.currentState.name}_${ReelStateEventSuffix.onAlternate}`;
    this.nextState(transitionName);
  }

  public error(message: string): void {
    Log.throw(`[${this.reel.label}-States] ${message}`);
  }

  public addState(state: ReelState): void {
    this.reelStates.set(state.name, state);
  }

  public getReelState(): Map<string, ReelState> {
    return this.reelStates;
  }

  public mapTransition(from: string, event: string, to: string): void {
    const transition = new ReelStateTransition(from, event, to);
    this.reelStateTransitions.set(`${from}_${event}`, transition);
  }

  protected enterState(state: ReelState): void {
    this.currentState = state;
    this.events.router.emit(SpinReelStatesEvent.onEnterState, this);
    void this.currentState.onEnter();
    if (this.currentState.isEnd()) {
      this.starting = false;
      this.setStarted(false);
      this.events.router.emit(SpinReelStatesEvent.onEnd, this);
    }
  }

  protected nextState(transitionName: string): void {
    this.currentState.onExit().then(() => {
      this.events.router.emit(SpinReelStatesEvent.onExitState, this);
      if (this.reelStateTransitions.has(transitionName)) {
        const transition = this.reelStateTransitions.get(transitionName);
        if (this.reelStates.has(transition.to)) {
          // Log.i(
          //   `[${this.reel.label}-States] '${transition.from}' -> '${transition.to}'`
          // );
          const nextState = this.reelStates.get(transition.to);
          this.enterState(nextState);
        }
      } else {
        Log.throw(
          `[${this.reel.label}-States] Transition invalid: '${transitionName}'`
        );
      }
    });
  }
}
