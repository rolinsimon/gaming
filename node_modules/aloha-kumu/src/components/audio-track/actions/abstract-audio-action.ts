import { SpinReelStates } from '@kumu/components/reels/state/spin-reel-states';
import { registry } from '@kumu/registry/registry';
import { AudioService } from '@kumu/services/audio/audio-service';
import { EventsService } from '@kumu/services/events/events-service';
import { KumuEventType } from '@kumu/services/services-enums';
import { StateService } from '@kumu/services/state/state-service';
import gsap from 'gsap';
import { IAudioTrackData } from '../audio-track-interfaces';

export abstract class AbstractAudioAction {
  /** AudioService {@link AudioService} */
  protected audioService: AudioService;
  /** EventsService {@link EventsService} */
  protected events: EventsService;
  /** StateService {@link StateService} */
  protected stateService: StateService;
  protected actionEvent: {
    eventName: keyof KumuEventType;
    actionFunc: () => void;
  };

  constructor(
    protected soundName: string,
    protected mapAudioTrack: IAudioTrackData
  ) {
    this.audioService = registry.getService(AudioService);
    this.events = registry.getService(EventsService);
    this.stateService = registry.getService(StateService);
    this.addListener();
  }

  protected addListener(): void {
    const funcAction = (...args: any) => {
      if (this.mapAudioTrack.stateConditionName !== undefined) {
        if (
          this.stateService.getCurrentState().name !==
          this.mapAudioTrack.stateConditionName
        ) {
          return;
        }
      }
      if (this.mapAudioTrack.spinStateConditionName !== undefined) {
        if (
          args[0].getCurrentStateName() !==
          this.mapAudioTrack.spinStateConditionName
        ) {
          return;
        }
      }
      if (this.mapAudioTrack.spinStateConditionReelId !== undefined) {
        if (
          (args[0] as SpinReelStates).getReel().getId() !==
          this.mapAudioTrack.spinStateConditionReelId
        ) {
          return;
        }
      }
      if (this.mapAudioTrack.firstStringCondition !== undefined) {
        if (args[0] !== this.mapAudioTrack.firstStringCondition) {
          return;
        }
      }
      if (this.mapAudioTrack.soundNotPlaying !== undefined) {
        if (
          true ===
          this.audioService.isPlaying(this.mapAudioTrack.soundNotPlaying)
        ) {
          return;
        }
      }
      if (this.mapAudioTrack.bigWinIndex !== undefined) {
        if (this.mapAudioTrack.bigWinIndex !== args[0].index) {
          return;
        }
      }
      if (this.mapAudioTrack.symbolLandingCondition !== undefined) {
        const condition = this.mapAudioTrack.symbolLandingCondition;
        if (
          condition.reelType.includes(args[0].reelType) === false ||
          condition.reelIndex.includes(args[0].reelIndex) === false ||
          condition.symbolId.includes(args[0].symbolId) === false ||
          condition.newSymbol.includes(args[0].newSymbol) === false ||
          condition.wToIndex.includes(args[0].wToIndex) === false ||
          condition.hasMoved.includes(args[0].hasMoved) === false
        ) {
          return;
        }
      }
      if (
        this.mapAudioTrack.props !== undefined &&
        this.mapAudioTrack.props.delay !== undefined
      ) {
        gsap.delayedCall(this.mapAudioTrack.props.delay, () => {
          this.action(...args);
        });
      } else {
        this.action(...args);
      }
    };
    this.actionEvent = {
      eventName: this.mapAudioTrack.eventName,
      actionFunc: funcAction,
    };
    this.events.router.on(this.mapAudioTrack.eventName, funcAction);
  }

  public removeListener() {
    this.events.router.off(
      this.actionEvent.eventName,
      this.actionEvent.actionFunc
    );
  }

  protected abstract action(...args: any): void;
}
