import { IBaseReelProps } from '@kumu/components/reels/reels-props';
import { BaseReel } from '@kumu/components/reels/reels/base/base-reel';
import { StandardReel } from '@kumu/components/reels/reels/standard/standard-reel';
import {
  IBaseReelAnimationProps,
  IReelStateProps,
} from '@kumu/components/reels/state/spin-machine-props';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import { registry } from '@kumu/registry/registry';
import { EventsService } from '@kumu/services/events/events-service';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { SpinBehavior } from '@kumu/services/game-settings/spin-behavior';
import { AbortGroup, deepMerge } from '@kumu/utils';

export class ReelState<
  P extends IReelStateProps = IReelStateProps,
  R extends BaseReel<IBaseReelProps> = StandardReel,
> {
  protected properties: P;
  protected stateName: string;
  protected reel: R;
  /** EventsService {@link EventsService}*/
  protected events: EventsService;
  /** spin behavior from GameSettingsService {@link SpinBehavior} */
  protected spinBehavior: SpinBehavior;
  protected abortGroup: AbortGroup;

  constructor(props: P, reel: R) {
    this.properties = props;
    this.stateName = props.name;
    this.reel = reel;
    this.events = registry.getService(EventsService);
    const gameSettingsService = registry.getService(GameSettingsService);
    this.spinBehavior = gameSettingsService.getSpinBehavior();
    this.abortGroup = new AbortGroup();
  }

  public get name(): string {
    return this.stateName;
  }

  public isEnd(): boolean {
    return Boolean(this.properties.end);
  }

  public async onEnter(): Promise<void> {
    this.abortGroup?.abort();
    this.abortGroup = new AbortGroup();
  }

  public async onComplete(): Promise<void> {
    this.complete();
  }

  public async onSkip(): Promise<void> {
    this.skip();
  }

  public async onExit(): Promise<void> {
    // ..
  }

  public async onInturrupt(): Promise<void> {
    this.abortGroup?.abort();
    await this.reel.inturrupt();
  }

  public getAnimProps(): IBaseReelAnimationProps {
    return (
      this.properties.animProps[this.spinBehavior.reelStateAnimationMode()] ??
      this.properties.animProps.default
    );
  }

  public setProperties(
    statesDefault: DeepPartial<IReelStateProps>,
    statesReel: DeepPartial<IReelStateProps>,
  ) {
    this.properties = deepMerge(this.properties, statesDefault, statesReel);
  }

  protected complete(): void {
    this.reel.getStates().complete();
  }

  protected skip(): void {
    this.reel.getStates().skip();
  }

  protected alternate(): void {
    this.reel.getStates().alternate();
  }

  protected error(msg: string): void {
    this.reel.getStates().error(msg);
  }
}
