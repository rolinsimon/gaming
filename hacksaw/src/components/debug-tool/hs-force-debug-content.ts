import { KumuForceIds } from '@kumu/components/debug-tool/debug-tool-enums';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';

import { HacksawCasino } from '@hacksaw/schema/hs-casino-schema';
import { ForceDebugContent } from '@kumu/components/debug-tool/content/force-debug-content';
import { KumuSymbolId } from '@kumu/core-enums';
import { registry } from '@kumu/registry/registry';
import { OutgoingVendorEvent } from '@kumu/services/services-enums';
import { Log } from '@kumu/utils';
import RawResponse = HacksawCasino.Wager.RawResponse;
import Event = HacksawCasino.Wager.Event2;
import Action = HacksawCasino.Wager.Action2;

/**
 * Select one of the senario given by the server for tests
 */
export class HsForceDebugContent extends ForceDebugContent {
  protected hsScenarioInput: HTMLTextAreaElement;
  protected hsSaveButton: HTMLButtonElement;
  protected hacksawCasinoSymbolMap: Record<string, KumuSymbolId>;

  constructor(
    id: string,
    contentContainer: HTMLDivElement,
    tabContainer: HTMLDivElement,
    tabAsset: string,
  ) {
    super(id, contentContainer, tabContainer, tabAsset);
    this.listScenarioNames = [];
  }

  public async init(): Promise<void> {
    this.gameSettingsService = registry.getService(GameSettingsService);

    this.debugToolService.initLocalScenario();
  }

  protected initHtmlElements(): void {
    super.initHtmlElements();
    this.hsScenarioInput = document.getElementById(
      'ScenarioInput',
    ) as HTMLTextAreaElement;
    this.hsSaveButton = document.getElementById(
      'SaveButton',
    ) as HTMLButtonElement;
    this.eventsService.router.on(OutgoingVendorEvent.onGameStarted, () => {
      if (this.selectedForceBtn) {
        const scenarioName = this.selectedForceBtn.getAttribute(
          KumuForceIds.FORCE_BTN_DATA,
        );
        const dataEvent =
          this.debugToolService.getForcersDataEvents(scenarioName);
        this.hsScenarioInput.innerText = JSON.stringify(dataEvent);
        this.hsSaveButton.click();
      }
    });
    this.manageScenario.innerHTML = '';
    this.manageScenario.className = '';
  }

  protected initCustomScenarioButton() {
    if (!this.hacksawCasinoSymbolMap) {
      this.customScenarioError();
      Log.w(
        `[HsForceDebugContent] hacksawCasinoSymbolMap not declared for this game. 
          Fix in [Game]Setup.registerClasses():
            if (__DEBUG__ || __STAGING__) {
              registry.removeClass(KumuDebugContents.FORCE);
              registry.addClass(KumuDebugContents.FORCE, [Game]HsForceDebugContent); 
            }`,
      );
    }
    this.customScenarioButton.addEventListener('click', () => {
      this.saveHsScenarioError();
    });
    this.customKmsScenarioButton.addEventListener('click', () => {
      this.saveKumuScenarioError();
    });
  }

  protected saveHsScenarioError() {
    if (this.customScenarioInput.value === '') {
      this.customScenarioError();
      return;
    }
    const currentRawRecord = this.commsService.gameSession().current()
      ?.raw as RawResponse;
    if (currentRawRecord === undefined) {
      this.customScenarioError();
      return;
    }
    const currentEvents = currentRawRecord.round?.events;
    if (currentEvents === undefined) {
      this.customScenarioError();
      return;
    }
    const currentTags: string[] = [];
    currentEvents.forEach((event: Event) => {
      const { awa, wa } = event;
      if (event.c !== null && event.c.actions !== undefined) {
        event.c.actions.forEach((action: Action) => {
          const name = action.at;
          switch (name) {
            case 'gridwin':
              currentTags.push(
                `${name}_${this.hacksawCasinoSymbolMap[action.data.symbol]}`,
              );
              break;
            case 'bonusfeaturewon':
              currentTags.push(
                `${name}_${(action.data as any).bfw}_${(action.data as any).bfc}`,
              );
              break;
            case 'remove':
              break;
            case 'packLuckCardReveal':
              currentTags.push(
                `${name}_${action.data.cardRarity}_${action.data.cardId}`,
              );
              break;
            default:
              currentTags.push(this.generateDefaultActionTag(action));
              break;
          }
        });
        currentTags.push(`wa_${wa}`);
        currentTags.push(`awa_${awa}`);
      }
    });

    const hsDebugForcerScenarioString: string = `
        '${this.customScenarioInput.value}' : {
          sequenceID: '${this.customScenarioInput.value}',
          tags: ${JSON.stringify(currentTags)},
          dataEvent: ${JSON.stringify(currentEvents)},
        }
      `;
    navigator.clipboard.writeText(hsDebugForcerScenarioString);
    Log.d('hsDebugForcerScenario', hsDebugForcerScenarioString);

    this.customScenarioButton.style.backgroundColor = 'green';
    setTimeout(() => {
      this.customScenarioButton.style.backgroundColor = '';
    }, 5000);
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  protected generateDefaultActionTag(action: Action): string {
    return '';
  }

  protected customScenarioError() {
    this.customScenarioButton.style.backgroundColor = 'red';
    setTimeout(() => {
      this.customScenarioButton.style.backgroundColor = '';
    }, 5000);
  }

  protected manageBtnSelection(
    selectedBtn: HTMLButtonElement,
    button: HTMLButtonElement,
  ): HTMLButtonElement {
    this.selectedForceBtn = super.manageBtnSelection(selectedBtn, button);
    if (this.selectedForceBtn) {
      const scenarioName = this.selectedForceBtn.getAttribute(
        KumuForceIds.FORCE_BTN_DATA,
      );
      const dataEvent =
        this.debugToolService.getForcersDataEvents(scenarioName);
      if (dataEvent !== undefined) {
        this.hsScenarioInput.innerText = JSON.stringify(dataEvent);
        this.hsSaveButton.click();
      }
    }

    return this.selectedForceBtn;
  }
}
