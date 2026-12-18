import { SpinReelStates } from '@kumu/components/reels/state/spin-reel-states';
import { KumuSpinStates } from '@kumu/core-enums';
import { registry } from '@kumu/registry/registry';
import { EventsService } from '@kumu/services/events/events-service';
import {
SpinMachineEvent,
SpinReelStatesEvent,
} from '@kumu/services/services-enums';

export class SpinMachine {
  /** EventsService {@link EventsService}*/
  protected events: EventsService;
  protected spinReelStates: SpinReelStates[];
  constructor() {
    this.events = registry.getService(EventsService);
    this.spinReelStates = [];
  }

  public init(stateName: string = KumuSpinStates.IDLE): void {
    this.spinReelStates.forEach((states) => {
      this.events.router.on(
        SpinReelStatesEvent.onStarted,
        this.onStatesStarted,
        this
      );
      this.events.router.on(SpinReelStatesEvent.onEnd, this.onStatesEnd, this);
      states.init(this, stateName);
    });
  }

  public addReelStates(reelStates: SpinReelStates): void {
    this.spinReelStates.push(reelStates);
  }

  public isSpinning(): boolean {
    const spinnings = this.spinReelStates.map((states) => states.isSpinning());
    return spinnings.includes(true);
  }

  public spin(): void {
    if (!this.isSpinning()) {
      this.events.router.emit(SpinMachineEvent.onSpinStarting);
      this.spinReelStates.forEach((states) => states.startSpin());
    }
  }

  public inturrupt(): void {
    this.spinReelStates.forEach((states) => states.inturrupt());
  }

  public skip(): void {
    if (this.isSpinning()) {
      this.spinReelStates.forEach((states) => states.skip());
    }
  }

  protected onStatesStarted(): void {
    this.events.router.emit(SpinMachineEvent.onSpinStarted);
  }

  protected onStatesEnd(): void {
    if (!this.isSpinning()) {
      this.events.router.emit(SpinMachineEvent.onSpinComplete);
    }
  }
}
