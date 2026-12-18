import { HtmlDualDiv } from '@kumu/global/classes/html/html-dual-div';
import { registry } from '@kumu/registry/registry';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { LocalisationService } from '@kumu/services/localisation/localisation-service';
import { GameSettingsEvent } from '@kumu/services/services-enums';

export class UIAutoplayRemainingController extends HtmlDualDiv {
  protected localisation: LocalisationService;
  protected gameSettingsService: GameSettingsService;

  constructor(ui: HTMLDivElement, id: string) {
    super(ui, id);
    this.localisation = registry.getService(LocalisationService);
    this.gameSettingsService = registry.getService(GameSettingsService);

    this.addEventListeners();
    this.autoplayRemaining(0);
  }

  protected addEventListeners(): void {
    this.eventsService.router.on(
      GameSettingsEvent.onAutoplayConsumed,
      (autoplayRemaining: number) => {
        this.autoplayRemaining(autoplayRemaining);
      }
    );
    this.eventsService.router.on(
      GameSettingsEvent.onAutoplayStart,
      (autoplayRemaining: number) => {
        this.autoplayRemaining(autoplayRemaining);
      }
    );
    this.eventsService.router.on(GameSettingsEvent.onAutoplayEnd, () => {
      this.autoplayRemaining(0);
    });
  }

  public autoplayRemaining(autoplayRemaining: number): void {
    if (autoplayRemaining === 0) {
      this.changeDivText('');
      return;
    }
    if (autoplayRemaining !== Infinity) {
      this.changeDivText('' + autoplayRemaining);
    }
  }
}
