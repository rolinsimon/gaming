import { ReelsComponent } from '@kumu/components/reels/reels-component';
import { IBaseReelProps } from '@kumu/components/reels/reels-props';
import { BaseReel } from '@kumu/components/reels/reels/base/base-reel';
import { ReelState } from '@kumu/components/reels/state/reel-state';
import { IWaitForResponseReelStateProps } from '@kumu/components/reels/state/spin-machine-props';
import { registry } from '@kumu/registry/registry';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { BaseReelEvent } from '@kumu/services/services-enums';

interface ICheckFlags {
  active: boolean;
  response: boolean;
  duration: boolean;
}

export class WaitForResponseReelState extends ReelState<IWaitForResponseReelStateProps> {
  protected check: ICheckFlags;
  protected reels;

  constructor(
    props: IWaitForResponseReelStateProps,
    reel: BaseReel<IBaseReelProps>,
  ) {
    super(props, reel);
    this.reels = registry.getComponent(ReelsComponent);
    this.reset();
    this.events.router.on(
      BaseReelEvent.onReelStarting,
      (data: { reel: BaseReel }) => {
        if (data.reel === this.reel) {
          this.onReelStarting();
        }
      },
    );
    this.events.router.on(
      BaseReelEvent.onReelComplete,
      (data: { reel: BaseReel }) => {
        if (data.reel === this.reel) {
          this.onReelComplete();
        }
      },
    );
    this.events.router.on(
      BaseReelEvent.onReelSpinResponse,
      (data: { reel: BaseReel }) => {
        if (data.reel === this.reel) {
          this.onSpinResponse();
        }
      },
    );
  }

  public async onEnter(): Promise<void> {
    await super.onEnter();

    const properties = this.getAnimProps();
    const { duration } = properties;

    if (this.properties.spinStarted) {
      this.reel.getStates().setStarted(true);
    }
    await this.abortGroup.delay(duration);

    this.check.duration = true;
    if (this.check.response) {
      this.nextState();
    }
  }

  public async onExit(): Promise<void> {
    this.reset();
  }

  protected onReelStarting(): void {
    this.check.active = true;
  }

  protected onReelComplete(): void {
    this.check.active = false;
  }

  protected onSpinResponse(): void {
    if (this.check.active) {
      this.check.response = true;
      if (this.check.duration) {
        this.nextState();
      }
    }
  }

  protected nextState(): void {
    const gameSettingsService = registry.getService(GameSettingsService);
    const accel = gameSettingsService.getSpinBehavior().isSpinAccelerated();
    const shouldAnticipate =
      !accel && this.reels.shouldSpinAnticipate(this.reel);
    if (shouldAnticipate) {
      this.alternate();
    } else {
      this.complete();
    }
  }

  protected reset(): void {
    this.check = {
      active: false,
      response: false,
      duration: false,
    };
  }
}
