import { HtmlMenuContainerComponent } from '@kumu/components/html/menu/html-menu-container-component';
import { registry } from '@kumu/registry/registry';
import { EventsService } from '@kumu/services/events/events-service';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { i18nService } from '@kumu/services/i18n/i18n-service';
import { LocalisationService } from '@kumu/services/localisation/localisation-service';

/**
 * Abstract class base for any content to display in the menu componenet
 */
export abstract class AbstractMenuContent {
  /** EventsService {@link EventsService}*/
  protected eventsService: EventsService;
  /** i18nService {@link i18nService} */
  protected i18nService: i18nService;
  /** LocalisationService {@link LocalisationService} */
  protected localisationService: LocalisationService;
  /** GameSettingsService {@link GameSettingsService} */
  protected gameSettingsService: GameSettingsService;
  /** HtmlMenuContainerComponent {@link HtmlMenuContainerComponent} */
  protected menuComponent: HtmlMenuContainerComponent;
  /** Id of the content */
  protected id: string;
  /** HTML div cContainer for the content */
  protected contentContainer: HTMLDivElement;
  /** HTML content */
  protected content: HTMLDivElement;

  constructor(id: string, contentContainer: HTMLDivElement) {
    this.id = id;
    this.contentContainer = contentContainer;
    this.menuComponent = registry.getComponent(HtmlMenuContainerComponent);
    this.i18nService = registry.getService(i18nService);
    this.localisationService = registry.getService(LocalisationService);
    this.gameSettingsService = registry.getService(GameSettingsService);
    this.eventsService = registry.getService(EventsService);

    const content = this.createContent();
    if (this.contentContainer) {
      this.contentContainer.insertAdjacentHTML('beforeend', content);
      this.content = document.getElementById(this.id) as HTMLDivElement;
    } else {
      console.error(
        `ContentContainer is null for ${this.id}. DOM element may not exist yet.`
      );
    }

    this.createListeners();
  }

  /**
   *
   * @returns Id of the content
   */
  public getId(): string {
    return this.id;
  }

  /**
   *
   * @returns HTML content to display
   */
  public getContent(): HTMLDivElement {
    return this.content;
  }

  /**
   * Create the HTML content
   * @returns HTML string to insert into the container
   */
  protected abstract createContent(): string;

  /**
   * Create the listeners at the end of the constructor
   */
  protected abstract createListeners(): void;
}
