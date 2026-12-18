import { AbstractDebugContent } from '@kumu/components/debug-tool/content/abstract-debug-content';
import { DebugToolComponent } from '@kumu/components/debug-tool/debug-tool-component';
import {
  ATT_HTML_TITLE,
  KumuDebugContentIds,
  KumuForceIds,
} from '@kumu/components/debug-tool/debug-tool-enums';
import { GameProvider } from '@kumu/core-enums';
import { HtmlDualButton } from '@kumu/global/classes/html/html-dual-button';
import { HtmlDualDiv } from '@kumu/global/classes/html/html-dual-div';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import {
  DebugToolEvent,
  GameSettingCookiesName,
  OutgoingVendorEvent,
} from '@kumu/services/services-enums';

import forceBtnTemplate from '@kumu/components/debug-tool/content/force-btn.html.ejs';
import forceDebugTemplate from '@kumu/components/debug-tool/content/force-debug-content.html.ejs';
import forceDivTemplate from '@kumu/components/debug-tool/content/force-div.html.ejs';
import { registry } from '@kumu/registry/registry';
import { CommsService } from '@kumu/services/comms/comms-service';
import { KumuWagerResponse } from '@kumu/services/comms/data/kumu-wager-response';
import { Log, renderTemplate } from '@kumu/utils';

// const regexForceDebugSplit = /_[0-9]*X/g;

/**
 * Select one of the senario given by the server for tests
 */
export class ForceDebugContent extends AbstractDebugContent {
  /** GameSettingsService {@link GameSettingsService} */
  protected gameSettingsService: GameSettingsService;
  /** Button selected by the user */
  protected selectedForceBtn: HTMLButtonElement;
  /** Selected filter */
  protected selectedFilterBtn: HTMLButtonElement;
  /** HTML containing the buttons of scenario after filter */
  protected scenarioDataDiv: HTMLDivElement;
  /** Maps of force buttons */
  protected forceDivs: Map<string, HTMLDivElement>;
  /** Text to display the selected scenario */
  protected uiText: HtmlDualDiv;
  /** Div containing button to manage scenario */
  protected manageScenario: HTMLDivElement;
  /** Input to manage scenario name */
  protected manageInputScenario: HTMLInputElement;
  /** Div containing button to filter by groupName */
  protected filterDiv: HTMLDivElement;
  /** Div containing button to filter by tag */
  protected filterTagDiv: HTMLDivElement;
  /** List of existing tags */
  protected listSelectedTags: Map<string, boolean>;
  /** Checkbox to remember */
  protected rememberCheckbox: HTMLInputElement;
  /** List of the names of scenarios */
  protected listScenarioNames: string[];
  protected customScenarioInput: HTMLInputElement;
  protected customScenarioButton: HTMLButtonElement;
  protected customKmsScenarioButton: HTMLButtonElement;
  /** CommsService {@link CommsService} */
  protected commsService: CommsService;

  constructor(
    id: string,
    contentContainer: HTMLDivElement,
    tabContainer: HTMLDivElement,
    tabAsset: string,
  ) {
    super(id, contentContainer, tabContainer, tabAsset);
    this.listScenarioNames = [];
    this.commsService = registry.getService(CommsService);
  }

  public async init(): Promise<void> {
    this.gameSettingsService = registry.getService(GameSettingsService);

    if (__PROVIDER__ === GameProvider.aloha) {
      await this.debugToolService.initScenarioConnection();
    }
  }

  public getUiText(): HtmlDualDiv {
    return this.uiText;
  }

  protected initComponentAndServices(): void {}

  protected createContent(): string {
    return renderTemplate(forceDebugTemplate, {
      content_id: KumuDebugContentIds.FORCE,
      content_title: ATT_HTML_TITLE,
      filter_div_id: KumuForceIds.FILTER_CONTAINER,
      filter_tag_div_id: KumuForceIds.FILTER_TAGS_CONTAINER,
      force_div_id: KumuForceIds.FORCE_CONTAINER,
      scenario_data_id: KumuForceIds.DATA_CONTAINER,
      shortcut_force_ui_class: KumuForceIds.SHORTCUT_BTN_FORCE,
      force_text_ui_class: KumuForceIds.FORCE_SCENARIO_TEXT,
      scenario_manage_id: KumuForceIds.MANAGE_SCENARIO_CONTAINER,
      scenario_input_id: KumuForceIds.MANAGE_SCENARIO_INPUT,
      // scenario_rename_id: KumuForceIds.RENAME_SCENARIO_BUTTON,
      scenario_delete_id: KumuForceIds.DELETE_SCENARIO_BUTTON,
      checkbox_remember_force: KumuForceIds.REMEMBER_SCENARIO,
      custom_scenario_input_id: KumuForceIds.CUSTOM_SCENARIO_INPUT,
      custom_scenario_button_id: KumuForceIds.CUSTOM_SCENARIO_BUTTON,
      custom_kms_scenario_button_id: KumuForceIds.CUSTOM_KMS_SCENARIO_BUTTON,
    });
  }

  protected initHtmlElements(): void {
    this.forceDivs = new Map();
    this.listSelectedTags = new Map();
    this.scenarioDataDiv = document.getElementById(
      KumuForceIds.DATA_CONTAINER,
    ) as HTMLDivElement;

    const debugTool = registry.getComponent(DebugToolComponent);

    const button = new HtmlDualButton(
      this.content,
      KumuForceIds.SHORTCUT_BTN_FORCE,
    );
    button.addCustomEventListeners(() => {
      debugTool.changeContentTo(KumuDebugContentIds.FORCE);
      debugTool.show();
    });

    this.uiText = new HtmlDualDiv(
      this.content,
      KumuForceIds.FORCE_SCENARIO_TEXT,
    );
    button.getDiv(1).innerHTML = '';
    this.uiText.getDiv(1).innerHTML = '';
    document.body.insertAdjacentElement('beforeend', button.getDiv(0));
    document.body.insertAdjacentElement('beforeend', this.uiText.getDiv(0));

    this.manageScenario = document.getElementById(
      KumuForceIds.MANAGE_SCENARIO_CONTAINER,
    ) as HTMLDivElement;
    this.manageScenario.style.display = 'none';

    this.manageInputScenario = document.getElementById(
      KumuForceIds.MANAGE_SCENARIO_INPUT,
    ) as HTMLInputElement;

    // const renameButton = document.getElementById(
    //   KumuForceIds.RENAME_SCENARIO_BUTTON
    // ) as HTMLButtonElement;
    // renameButton.addEventListener('click', () => {
    //   this.debugToolService.renameScenarioConnection(
    //     this.selectedForceBtn.getAttribute(KumuForceIds.FORCE_BTN_DATA),
    //     this.manageInputScenario.value
    //   );
    //   this.selectedForceBtn.parentElement.removeChild(this.selectedForceBtn);
    //   this.selectedForceBtn = this.manageBtnSelection(
    //     this.selectedForceBtn,
    //     null
    //   );
    // });

    const deleteButton = document.getElementById(
      KumuForceIds.DELETE_SCENARIO_BUTTON,
    ) as HTMLButtonElement;
    deleteButton.addEventListener('click', () => {
      this.debugToolService.deleteScenarioConnection(
        this.selectedForceBtn.getAttribute(KumuForceIds.FORCE_BTN_DATA),
      );
      this.selectedForceBtn.parentElement.removeChild(this.selectedForceBtn);
      this.selectedForceBtn = this.manageBtnSelection(
        this.selectedForceBtn,
        null,
      );
    });
    this.filterDiv = document.getElementById(
      KumuForceIds.FILTER_CONTAINER,
    ) as HTMLDivElement;

    this.filterTagDiv = document.getElementById(
      KumuForceIds.FILTER_TAGS_CONTAINER,
    ) as HTMLDivElement;

    this.rememberCheckbox = document.getElementById(
      KumuForceIds.REMEMBER_SCENARIO,
    ) as HTMLInputElement;
    this.rememberCheckbox.addEventListener('change', () => {
      if (this.selectedForceBtn === undefined) {
        this.gameSettingsService.recordSetting(
          GameSettingCookiesName.rememberScenario,
          '',
        );
      } else {
        if (this.rememberCheckbox.checked === true) {
          this.gameSettingsService.recordSetting(
            GameSettingCookiesName.rememberScenario,
            this.selectedForceBtn.getAttribute(KumuForceIds.FORCE_BTN_DATA),
          );
        } else {
          this.gameSettingsService.recordSetting(
            GameSettingCookiesName.rememberScenario,
            '',
          );
        }
      }
    });

    this.customScenarioInput = document.getElementById(
      KumuForceIds.CUSTOM_SCENARIO_INPUT,
    ) as HTMLInputElement;

    this.customScenarioButton = document.getElementById(
      KumuForceIds.CUSTOM_SCENARIO_BUTTON,
    ) as HTMLButtonElement;
    this.customKmsScenarioButton = document.getElementById(
      KumuForceIds.CUSTOM_KMS_SCENARIO_BUTTON,
    ) as HTMLButtonElement;

    this.initCustomScenarioButton();
  }

  protected initCustomScenarioButton() {
    this.customScenarioButton.addEventListener('click', () => {
      if (this.customScenarioInput.value !== '') {
        const scenarioName = this.customScenarioInput.value;
        if (this.listScenarioNames.includes(scenarioName)) {
          this.customScenarioInput.style.backgroundColor = 'red';
          setTimeout(() => {
            this.customScenarioInput.style.backgroundColor = '';
          }, 5000);
          return;
        }
        this.debugToolService.saveCustomScenario(
          this.customScenarioInput.value,
        );
        this.customScenarioInput.style.backgroundColor = 'white';
      }
    });
    this.customKmsScenarioButton.addEventListener('click', () => {
      this.saveKumuScenarioError();
    });

    this.eventsService.router.on(
      DebugToolEvent.customScenarioResponse,
      (success: boolean) => {
        if (success) {
          this.customScenarioButton.style.backgroundColor = 'green';
        } else {
          this.customScenarioButton.style.backgroundColor = 'red';
        }
        setTimeout(() => {
          this.customScenarioButton.style.backgroundColor = '';
        }, 5000);
      },
    );
  }
  protected saveKumuScenarioError() {
    if (this.customScenarioInput.value === '') {
      this.customKumuScenarioError();
      return;
    }
    const wager = {
      ...(<KumuWagerResponse>(
        this.commsService.gameSession().current().response
      )),
      ...{
        kind: 'wager',
        status: 'ok',
        message: this.customScenarioInput.value,
        action: 'wager',
      },
    };
    if (wager.wager === undefined) {
      this.customKumuScenarioError();
      return;
    }

    wager.wager.spinIndex = 0;
    const tags = wager.wager.spin
      .map((spin) => {
        return spin.features.activations.map((station) => {
          return 'station_' + station.symbol;
        });
      })
      .flat();

    const mockKms: string = `
        export const kmsMockResponse = {
          id: '${this.customScenarioInput.value}',
          label: '${this.customScenarioInput.value}',
          tags: ${JSON.stringify(tags)},
          actions: ['wager'],
          raw: ${JSON.stringify(wager)},
          
        }
      `;
    navigator.clipboard.writeText(mockKms);
    Log.d('hsDebugForcerScenario', mockKms);

    this.customKmsScenarioButton.style.backgroundColor = 'green';
    setTimeout(() => {
      this.customKmsScenarioButton.style.backgroundColor = '';
    }, 5000);
  }

  protected customKumuScenarioError() {
    this.customKmsScenarioButton.style.backgroundColor = 'red';
    setTimeout(() => {
      this.customKmsScenarioButton.style.backgroundColor = '';
    }, 5000);
  }
  protected createListeners(): void {
    this.eventsService.router.on(DebugToolEvent.forcersRegistered, () => {
      const remember = this.gameSettingsService.getSetting(
        GameSettingCookiesName.rememberScenario,
      );
      if (remember !== null && remember !== '') {
        this.rememberCheckbox.checked = true;
        this.debugToolService.setSelectedScenarioName(remember);
        const rememberTag = this.debugToolService.getForcersTags(remember);
        if (rememberTag !== undefined) {
          rememberTag.forEach((tag) => {
            const p = document.createElement('p');
            p.innerHTML = tag + ';';
            this.scenarioDataDiv.appendChild(p);
          });
        } else {
          this.gameSettingsService.recordSetting(
            GameSettingCookiesName.rememberScenario,
            '',
          );
        }
      }
      this.addForcers(...this.debugToolService.getForcersNames());
    });
    this.eventsService.router.on(
      DebugToolEvent.addingForcer,
      (scenarioName) => {
        this.addForcers(scenarioName);
      },
    );
  }

  /**
   * Add Forcers on debugTool forcer added event
   * @param presets - Array of presets to be added
   */
  public addForcers(...presets: string[]): void {
    presets.forEach((preset) => {
      const id = preset;
      this.listScenarioNames.push(id);
      const groupName = preset.split('-')[0];
      if (!this.forceDivs.has(groupName)) {
        this.addForceDiv(groupName);
        this.addFilterButton(groupName);
      }
      const tags = this.debugToolService.getForcersTags(preset);
      if (tags !== undefined) {
        tags.forEach((tag: string) => {
          if (!this.listSelectedTags.has(tag)) {
            this.listSelectedTags.set(tag, false);
          }
        });
      }

      const forceBtnHtml = renderTemplate(forceBtnTemplate, {
        preset: id,
        preset_prefix: KumuForceIds.FORCE_BTN_PREFIX,
        data: KumuForceIds.FORCE_BTN_DATA,
      });
      this.forceDivs
        .get(groupName)
        .insertAdjacentHTML('beforeend', forceBtnHtml);
      const forceBtn = document.getElementById(
        KumuForceIds.FORCE_BTN_PREFIX + id,
      ) as HTMLButtonElement;
      forceBtn.id = '';
      forceBtn.addEventListener('click', () => {
        this.onForceBtnClick(forceBtn);
      });
      if (this.rememberCheckbox.checked === true) {
        const remember = this.gameSettingsService.getSetting(
          GameSettingCookiesName.rememberScenario,
        );
        if (remember !== null && remember === preset) {
          this.eventsService.router.on(
            OutgoingVendorEvent.onGameStarted,
            () => {
              setTimeout(() => {
                this.selectedForceBtn = this.manageBtnSelection(
                  this.selectedForceBtn,
                  forceBtn,
                );
              }, 100);
            },
          );
        }
      }
    });
    this.listSelectedTags = new Map(
      [...this.listSelectedTags.entries()].sort(),
    );
    this.listSelectedTags.forEach((selected: boolean, tag: string) => {
      this.addFilterTagButton(tag);
    });
  }

  /**
   * Add a HTML container for all forcer by group name
   * @param groupName - Name of the group
   */
  protected addForceDiv(groupName: string): void {
    const groupDiv = renderTemplate(forceDivTemplate, {
      preset_prefix: KumuForceIds.FILTER_DIV_PREFIX,
      group_name: groupName,
    });
    const forceContainerDiv = document.getElementById(
      KumuForceIds.FORCE_CONTAINER,
    ) as HTMLDivElement;
    forceContainerDiv.insertAdjacentHTML('beforeend', groupDiv);
    const forceDiv = document.getElementById(
      KumuForceIds.FILTER_DIV_PREFIX + groupName,
    ) as HTMLDivElement;
    forceDiv.style.display = 'flex';
    this.forceDivs.set(groupName, forceDiv);
  }

  /**
   * Add a button to filter buttons
   * @param groupName - Name of the group of forcer
   */
  protected addFilterButton(groupName: string): void {
    const forceBtnHtml = renderTemplate(forceBtnTemplate, {
      preset: groupName,
      preset_prefix: KumuForceIds.FILTER_DIV_PREFIX,
      data: KumuForceIds.FILTER_BTN_DATA,
    });
    this.filterDiv.insertAdjacentHTML('beforeend', forceBtnHtml);

    const forceBtn = document.getElementById(
      KumuForceIds.FILTER_DIV_PREFIX + groupName,
    ) as HTMLButtonElement;
    forceBtn.addEventListener('click', (e) => this.onFilterBtnClick(e));
  }

  /**
   * Show or Hide container of the selected group of forcer
   * @param event - Event on button fliter click
   */
  protected onFilterBtnClick(event: MouseEvent): void {
    const button = event.target as HTMLButtonElement;
    const groupName = button.getAttribute(KumuForceIds.FILTER_BTN_DATA);
    this.selectedFilterBtn = this.manageBtnSelection(
      this.selectedFilterBtn,
      button,
    );
    this.selectedForceBtn = this.manageBtnSelection(
      this.selectedForceBtn,
      null,
    );

    this.forceDivs.forEach((forceDiv: HTMLDivElement) => {
      if (this.selectedFilterBtn === undefined) {
        forceDiv.style.display = 'flex';
        return;
      }
      if (forceDiv.id === KumuForceIds.FILTER_DIV_PREFIX + groupName) {
        forceDiv.style.display = 'flex';
      } else {
        forceDiv.style.display = 'none';
      }
    });
    this.updateTagFilter();
  }

  /**
   * Add a button to filter Tagbuttons
   * @param tag - Name of the tag of forcer
   */
  protected addFilterTagButton(tag: string): void {
    const forceBtnHtml = renderTemplate(forceBtnTemplate, {
      preset: tag,
      preset_prefix: KumuForceIds.FILTER_TAGS_DIV_PREFIX,
      data: KumuForceIds.FILTER_BTN_DATA,
    });
    this.filterTagDiv.insertAdjacentHTML('beforeend', forceBtnHtml);

    const forceBtn = document.getElementById(
      KumuForceIds.FILTER_TAGS_DIV_PREFIX + tag,
    ) as HTMLButtonElement;
    forceBtn.classList.replace('text-green-700', 'text-blue-700');
    forceBtn.classList.replace('border-green-700', 'border-blue-700');
    forceBtn.classList.replace('hover:bg-green-800', 'hover:bg-blue-800');
    forceBtn.addEventListener('click', (e) => this.onFilterTagBtnClick(e));
  }

  /**
   * Show or Hide container of the selected group of forcer
   * @param event - Event on button fliter click
   */
  protected onFilterTagBtnClick(event: MouseEvent): void {
    const button = event.target as HTMLButtonElement;
    const tag = button.getAttribute(KumuForceIds.FILTER_BTN_DATA);
    this.selectedForceBtn = this.manageBtnSelection(
      this.selectedForceBtn,
      null,
    );

    if (this.listSelectedTags.get(tag) === true) {
      this.listSelectedTags.set(tag, false);

      button.classList.remove('bg-blue-800');
      button.classList.replace('text-white', 'text-blue-700');
    } else {
      this.listSelectedTags.set(tag, true);
      button.classList.add('bg-blue-800');
      button.classList.replace('text-blue-700', 'text-white');
    }
    this.updateTagFilter();
  }

  /** update visible forceDivs with the tag filter selected */
  protected updateTagFilter(): void {
    const selectedTags: string[] = [];
    this.listSelectedTags.forEach((selected: boolean, tag: string) => {
      if (selected === true) {
        selectedTags.push(tag);
      }
    });
    this.forceDivs.forEach((forceDiv: HTMLDivElement) => {
      if (forceDiv.style.display === 'flex') {
        for (let i = 0; i < forceDiv.children.length; i++) {
          const forceButton = forceDiv.children[i] as HTMLButtonElement;
          if (selectedTags.length === 0) {
            forceButton.classList.replace(
              'border-blue-700',
              'border-green-700',
            );
            forceButton.style.display = 'flex';
            continue;
          }

          const presetName = forceButton.getAttribute(
            KumuForceIds.FORCE_BTN_DATA,
          );
          const tags = this.debugToolService.getForcersTags(presetName);
          let tagFound = 0;
          selectedTags.forEach((tag: string) => {
            if (tags.includes(tag)) {
              tagFound++;
              return;
            }
          });
          if (tagFound === 0) {
            forceButton.classList.replace(
              'border-blue-700',
              'border-green-700',
            );
            forceButton.style.display = 'none';
          } else if (tagFound === selectedTags.length) {
            forceButton.classList.replace(
              'border-green-700',
              'border-blue-700',
            );
            forceButton.style.display = 'flex';
          } else {
            forceButton.classList.replace(
              'border-blue-700',
              'border-green-700',
            );
            forceButton.style.display = 'flex';
          }
        }
      }
    });
  }

  /**
   * On click on a forcer button, select the button clicked
   * @param button - button clicked
   */
  protected onForceBtnClick(button: HTMLButtonElement): void {
    const scenarioName = button.getAttribute(KumuForceIds.FORCE_BTN_DATA);

    this.selectedForceBtn = this.manageBtnSelection(
      this.selectedForceBtn,
      button,
    );

    this.debugToolService.setSelectedScenarioName(
      this.selectedForceBtn?.getAttribute(KumuForceIds.FORCE_BTN_DATA),
    );
    this.scenarioDataDiv.innerHTML = '';
    if (this.selectedForceBtn !== undefined) {
      const tags = this.debugToolService.getForcersTags(scenarioName);
      tags.forEach((tag) => {
        const p = document.createElement('p');
        p.innerHTML = tag + ';';
        this.scenarioDataDiv.appendChild(p);
      });
    }
  }

  /**
   * Select of deselect the button
   * @param selectedBtn - The current selected button
   * @param button - the button clicked
   * @returns Return the selected button
   */
  protected manageBtnSelection(
    selectedBtn: HTMLButtonElement,
    button: HTMLButtonElement,
  ): HTMLButtonElement {
    if (selectedBtn) {
      selectedBtn.classList.remove('bg-green-800');
      selectedBtn.classList.replace('text-white', 'text-green-700');
      this.manageScenario.style.display = 'none';
      this.manageInputScenario.value = '';
    }
    if (button === null) {
      this.uiText.changeDivText('');
      this.scenarioDataDiv.innerHTML = '';
      return undefined;
    }
    const name = button.getAttribute(KumuForceIds.FORCE_BTN_DATA);

    if (name === null) {
      button.classList.add('bg-green-800', 'text-white');
      return button;
    } else {
      if (button !== selectedBtn) {
        button.classList.add('bg-green-800', 'text-white');
        this.uiText.changeDivText(name);
        this.manageScenario.style.display = 'flex';
        this.manageInputScenario.value = name;
        if (this.rememberCheckbox.checked === true) {
          this.gameSettingsService.recordSetting(
            GameSettingCookiesName.rememberScenario,
            name,
          );
        }
        selectedBtn = button;
      } else {
        this.uiText.changeDivText('');
        selectedBtn = undefined;
      }
    }
    return selectedBtn;
  }
}
