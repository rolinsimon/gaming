import { KumuStates } from '@kumu/core-enums';
import { registry } from '@kumu/registry/registry';
import { EventsService } from '@kumu/services/events/events-service';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { GameSettingsEvent } from '@kumu/services/services-enums';
import { StateService } from '@kumu/services/state/state-service';
import { Log } from '@kumu/utils';

export class Autoplay {
  /** EventsService {@link EventsService}*/
  protected events: EventsService;
  protected stateService: StateService;
  protected amountsAutoplay: number[];
  private nbAutoplay: number;

  constructor(protected gameSettingsService: GameSettingsService) {
    this.nbAutoplay = 0;
    this.stateService = registry.getService(StateService);
    this.events = registry.getService(EventsService);
    this.amountsAutoplay = [];
  }

  public setAmountsAutoplay(amountsAutoplay: number[]): void {
    this.amountsAutoplay = amountsAutoplay;
  }

  public getAmountsAutoplay(): number[] {
    return this.amountsAutoplay;
  }

  public getNbAutoplay(): number {
    return this.nbAutoplay;
  }

  public setNbAutoplay(nbAutoplay: number): void {
    this.nbAutoplay = nbAutoplay;
    if (this.nbAutoplay <= 0) {
      this.events.router.emit(GameSettingsEvent.onAutoplayEnd);
    }
  }

  public startAutoplay(): boolean {
    if (this.stateService.getCurrentState().name !== KumuStates.IDLE) {
      return;
    }
    this.stateService.complete();
    this.events.router.emit(GameSettingsEvent.onAutoplayStart, this.nbAutoplay);
  }

  public hasAutoplay() {
    if (this.nbAutoplay <= 0) {
      this.events.router.emit(GameSettingsEvent.onAutoplayEnd);
      return false;
    }
    return true;
  }

  public consumeAutoplay(): void {
    if (this.nbAutoplay > 0) {
      this.nbAutoplay--;
    }
    this.events.router.emit(
      GameSettingsEvent.onAutoplayConsumed,
      this.nbAutoplay
    );
    Log.d('[Autoplay:consumeAutoplay] spin left', this.nbAutoplay);
  }
}
