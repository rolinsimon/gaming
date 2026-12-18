import { AbstractDebugContent } from '@kumu/components/debug-tool/content/abstract-debug-content';
import {
ATT_HTML_TITLE,
KumuDebugContentIds,
KumuStateExpectedTypes,
KumuTestingIds,
} from '@kumu/components/debug-tool/debug-tool-enums';

import { DebugToolComponent } from '@kumu/components/debug-tool/debug-tool-component';
import {
IDebugScenarioExpectedResult,
IDebugScenarioTests,
TVarTesting,
} from '@kumu/components/debug-tool/debug-tool-interfaces';
import {
KumuStates
} from '@kumu/core-enums';
import { HtmlDualDiv } from '@kumu/global/classes/html/html-dual-div';
import {
AssetLoaderEvent,
StateServiceEvent,
} from '@kumu/services/services-enums';
import { StateService } from '@kumu/services/state/state-service';
import { renderTemplate } from '@kumu/utils';

import testingDebugTemplate from '@kumu/components/debug-tool/content/testing-debug-content.html.ejs';
import resultDivTemplate from '@kumu/components/debug-tool/content/testing-debug-result-div.html.ejs';
import resultLineTemplate from '@kumu/components/debug-tool/content/testing-debug-result-line.html.ejs';
import scenarioLineTemplate from '@kumu/components/debug-tool/content/testing-debug-scenario-line.html.ejs';
import { registry } from '@kumu/registry/registry';

/**
 * Tool to display current version and other data
 */
export class TestingDebugContent extends AbstractDebugContent {
  /** StateService {@link StateService} */
  protected stateService: StateService;
  protected varInitTesting: Map<string, TVarTesting>;
  protected varInitValue: Map<string, number | string>;
  protected scenarioTesting: Map<string, IDebugScenarioTests[]>;
  protected scenarioListContainer: HTMLDivElement;
  protected scenarioTestingResult: HTMLDivElement;
  protected scenarioNameMap: Map<string, HTMLDivElement>;
  protected checkBoxSelection: Map<string, HTMLInputElement>;
  protected scenarioSpinButtons: Map<string, HTMLButtonElement>;
  protected scenarioMapResult: Map<string, HTMLDivElement>;
  protected testIndex: number;
  protected forceUiButton: HtmlDualDiv | undefined;
  protected testNameInProgress: string;
  protected validResultInProgress: boolean;
  protected spinAllTestsButton: HTMLButtonElement;
  protected spinSelectedTestsButton: HTMLButtonElement;
  protected testsToBePlayed: string[];
  protected oneScenarioSelected: boolean;

  constructor(
    id: string,
    contentContainer: HTMLDivElement,
    tabContainer: HTMLDivElement,
    tabAsset: string
  ) {
    super(id, contentContainer, tabContainer, tabAsset);
    this.scenarioMapResult = new Map();
    this.scenarioNameMap = new Map();
    this.scenarioSpinButtons = new Map();
    this.checkBoxSelection = new Map();
    this.testNameInProgress = null;
    this.testsToBePlayed = [];
    this.oneScenarioSelected = false;
    this.testIndex = 0;
  }

  public init(): void {}

  protected initComponentAndServices(): void {
    this.stateService = registry.getService(StateService);
  }

  protected createContent(): string {
    return renderTemplate(testingDebugTemplate, {
      content_id: KumuDebugContentIds.TESTING,
      content_title: ATT_HTML_TITLE,
      scenario_list_name: KumuTestingIds.SCENARIO_LIST_CONTAINER,
      scenario_results_testing: KumuTestingIds.SCENARIO_RESULTS_CONTAINER,
      spin_all_tests_scenario: KumuTestingIds.SCENARIO_SPIN_ALL_TESTS,
      spin_selected_tests_scenario: KumuTestingIds.SCENARIO_SPIN_SELECTED_TESTS,
    });
  }

  protected initHtmlElements(): void {
    if (__DEBUG__ || __STAGING__) {
      this.scenarioListContainer = document.getElementById(
        KumuTestingIds.SCENARIO_LIST_CONTAINER
      ) as HTMLDivElement;

      this.scenarioTestingResult = document.getElementById(
        KumuTestingIds.SCENARIO_RESULTS_CONTAINER
      ) as HTMLDivElement;

      this.spinAllTestsButton = document.getElementById(
        KumuTestingIds.SCENARIO_SPIN_ALL_TESTS
      ) as HTMLButtonElement;
      this.spinAllTestsButton.addEventListener('click', () => {
        this.testsToBePlayed = [...this.scenarioTesting.keys()];
        this.scenarioNameMap.forEach((scenarioDiv: HTMLDivElement) => {
          scenarioDiv.style.backgroundColor = 'rgb(255 255 0 / 0.2)';
        });
        this.startScenario(this.testsToBePlayed.shift());
      });

      this.spinSelectedTestsButton = document.getElementById(
        KumuTestingIds.SCENARIO_SPIN_SELECTED_TESTS
      ) as HTMLButtonElement;
      this.spinSelectedTestsButton.style.opacity = '10%';
      this.spinSelectedTestsButton.style.pointerEvents = 'none';
      this.spinSelectedTestsButton.addEventListener('click', () => {
        this.checkBoxSelection.forEach((checkbox, scenarioName) => {
          if (checkbox.checked === true) {
            this.testsToBePlayed.push(scenarioName);
            this.scenarioNameMap.get(scenarioName).style.backgroundColor =
              'rgb(255 255 0 / 0.2)';
          }
        });

        this.startScenario(this.testsToBePlayed.shift());
      });
    }
  }

  protected createListeners(): void {
    if (__DEBUG__ || __STAGING__) {
      this.eventsService.router.on(AssetLoaderEvent.onLoadComplete, () => {
        this.initScenarioTesting();
        this.forceUiButton = registry.getComponent(DebugToolComponent).getScenarioUiText();
        this.eventsService.router.on(
          StateServiceEvent.onEnterState,
          (stateName: string) => {
            this.testScenario(stateName, true);
            this.manageSpinButton(stateName);
            if (stateName === KumuStates.IDLE) {
              this.testNameInProgress = null;
              if (this.testsToBePlayed.length !== 0) {
                this.startScenario(this.testsToBePlayed.shift());
              }
            }
          }
        );
        this.eventsService.router.on(
          StateServiceEvent.onExitState,
          (stateName: string) => {
            this.testScenario(stateName, false);
          }
        );
      });
    }
  }

  protected initScenarioTesting(): void {
    this.varInitTesting = this.debugToolService.getInitVarTesting();
    this.scenarioTesting = this.debugToolService.getScenarioTesting();
    if (this.scenarioTesting === undefined) {
      return;
    }

    [...this.scenarioTesting.keys()].forEach((scenarioName: string) => {
      const scenarioLineContent = renderTemplate(scenarioLineTemplate, {
        scenario_line_container:
          KumuTestingIds.SCENARIO_NAME_PREFIX + scenarioName,
        scenario_name: scenarioName,
        spin_test_scenario: KumuTestingIds.SCENARIO_SPIN_PREFIX + scenarioName,
        checkbox_scenario_selection:
          KumuTestingIds.SCENARIO_SPIN_SELECTION_PREFIX + scenarioName,
      });

      this.scenarioListContainer.insertAdjacentHTML(
        'beforeend',
        scenarioLineContent
      );

      const scenarioDiv = document.getElementById(
        KumuTestingIds.SCENARIO_NAME_PREFIX + scenarioName
      ) as HTMLDivElement;
      this.scenarioNameMap.set(scenarioName, scenarioDiv);

      const scenarioInputSelection = document.getElementById(
        KumuTestingIds.SCENARIO_SPIN_SELECTION_PREFIX + scenarioName
      ) as HTMLInputElement;
      scenarioInputSelection.addEventListener('change', () => {
        this.oneScenarioSelected = false;
        const checkboxSelection = [...this.checkBoxSelection.keys()];
        for (let i = 0; i < checkboxSelection.length; i++) {
          if (
            this.checkBoxSelection.get(checkboxSelection[i]).checked === true
          ) {
            this.oneScenarioSelected = true;
          }
        }
        if (this.oneScenarioSelected === true) {
          this.spinSelectedTestsButton.style.opacity = '100%';
          this.spinSelectedTestsButton.style.pointerEvents = 'auto';
        } else {
          this.spinSelectedTestsButton.style.opacity = '10%';
          this.spinSelectedTestsButton.style.pointerEvents = 'none';
        }
      });
      this.checkBoxSelection.set(scenarioName, scenarioInputSelection);

      const spinButton = document.getElementById(
        KumuTestingIds.SCENARIO_SPIN_PREFIX + scenarioName
      ) as HTMLButtonElement;
      this.scenarioSpinButtons.set(scenarioName, spinButton);
      spinButton.addEventListener('click', () => {
        this.startScenario(scenarioName);
      });

      const resultDivContent = renderTemplate(resultDivTemplate, {
        result_div_container: KumuTestingIds.RESULT_DIV_PREFIX + scenarioName,
        result_div_title: scenarioName,
        result_display_container:
          KumuTestingIds.RESULT_DISPLAY_PREFIX + scenarioName,
      });
      this.scenarioTestingResult.insertAdjacentHTML(
        'beforeend',
        resultDivContent
      );

      const resultDiv = document.getElementById(
        KumuTestingIds.RESULT_DISPLAY_PREFIX + scenarioName
      ) as HTMLDivElement;
      this.scenarioMapResult.set(scenarioName, resultDiv);
    });
  }

  protected manageSpinButton(stateName: string): void {
    this.scenarioSpinButtons.forEach((button: HTMLButtonElement) => {
      if (stateName === KumuStates.IDLE && this.testsToBePlayed.length === 0) {
        button.style.opacity = '100%';
        button.style.pointerEvents = 'auto';
        this.spinAllTestsButton.style.opacity = '100%';
        this.spinAllTestsButton.style.pointerEvents = 'auto';
        this.checkBoxSelection.forEach((checkbox) => {
          checkbox.style.opacity = '100%';
          checkbox.style.pointerEvents = 'auto';
        });
        if (this.oneScenarioSelected === true) {
          this.spinSelectedTestsButton.style.opacity = '100%';
          this.spinSelectedTestsButton.style.pointerEvents = 'auto';
        } else {
          this.spinSelectedTestsButton.style.opacity = '10%';
          this.spinSelectedTestsButton.style.pointerEvents = 'none';
        }
      } else {
        button.style.opacity = '10%';
        button.style.pointerEvents = 'none';
        this.spinAllTestsButton.style.opacity = '10%';
        this.spinAllTestsButton.style.pointerEvents = 'none';
        this.checkBoxSelection.forEach((checkbox) => {
          checkbox.style.opacity = '10%';
          checkbox.style.pointerEvents = 'none';
        });
        this.spinSelectedTestsButton.style.opacity = '10%';
        this.spinSelectedTestsButton.style.pointerEvents = 'none';
      }
    });
  }

  protected startScenario(scenarioName: string): void {
    if (this.stateService.getCurrentState().name === KumuStates.IDLE) {
      this.debugToolService.setSelectedScenarioName(scenarioName);
      this.debugToolService.setTestingRunning(true);
      this.forceUiButton?.changeDivText(scenarioName);
      this.testNameInProgress = scenarioName;
      this.stateService.complete();
    }
  }

  protected testScenario(stateName: string, entering: boolean): void {
    if (__DEBUG__ || __STAGING__) {
      if (this.scenarioTesting === undefined) {
        return;
      }
      if (this.testNameInProgress === null) {
        this.testNameInProgress =
          this.debugToolService.getSelectedScenarioName();

        if (!this.testNameInProgress) {
          return;
        }
      }

      const scenario: IDebugScenarioTests[] = this.scenarioTesting.get(
        this.testNameInProgress
      );
      // Log.w('[testScenario] SCENARIO', scenario);
      if (scenario === undefined) {
        return;
      }
      if (stateName === KumuStates.IDLE && entering === false) {
        this.testIndex = 0;
        this.validResultInProgress = true;
        this.varInitValue = new Map();
        this.varInitTesting.forEach(
          (initValue: (() => number) | number | string, key: string) => {
            if (typeof initValue === 'function') {
              this.varInitValue.set(key, initValue());
            } else {
              this.varInitValue.set(key, initValue);
            }
          }
        );
      }

      const stateTest: IDebugScenarioTests = scenario[this.testIndex];
      if (
        stateTest === undefined ||
        stateTest.stateName !== stateName ||
        stateTest.entering !== entering
      ) {
        // Log.w('[testScenario] NOT stateName or entering');
        return;
      }
      if (this.testIndex === 0) {
        this.scenarioNameMap.get(
          this.testNameInProgress
        ).style.backgroundColor = 'rgb(255 255 0 / 0.2)';
        this.scenarioMapResult.get(this.testNameInProgress).innerHTML = '';
      }

      stateTest.expectedResults.forEach(
        (expectedResult: IDebugScenarioExpectedResult) => {
          const container = renderTemplate(resultLineTemplate, {
            test_line_container: KumuTestingIds.RESULT_LINE_CONTAINER,
            test_line_name: expectedResult.name,
            test_line_state:
              this.testIndex +
              ' : ' +
              (entering ? 'Enter ' : 'Exit ') +
              stateTest.stateName,
            test_line_expected_id: KumuTestingIds.RESULT_LINE_EXPECTED,
            test_line_value_id: KumuTestingIds.RESULT_LINE_ACTUAL,
          });
          this.scenarioMapResult
            .get(this.testNameInProgress)
            .insertAdjacentHTML('beforeend', container);

          const containerDiv = document.getElementById(
            KumuTestingIds.RESULT_LINE_CONTAINER
          ) as HTMLDivElement;
          containerDiv.id = '';
          const expectedDiv = document.getElementById(
            KumuTestingIds.RESULT_LINE_EXPECTED
          ) as HTMLDivElement;
          expectedDiv.id = '';
          const actualDiv = document.getElementById(
            KumuTestingIds.RESULT_LINE_ACTUAL
          ) as HTMLDivElement;
          actualDiv.id = '';

          const expected = this.extractExpected(expectedResult);

          const currentValue = this.extractActual(expectedResult);
          if (currentValue === null) {
            containerDiv.style.backgroundColor = 'rgb(0 0 255 / 0.2)';
          } else {
            expectedDiv.innerHTML = expected;
            actualDiv.innerHTML = currentValue;
            // Log.w(
            //   '[testScenario] COMPARE',
            //   expectedResult.name,
            //   expected === currentValue,
            //   ': ',
            //   expected,
            //   '  =>  ',
            //   currentValue
            // );
            if (expected === currentValue) {
              containerDiv.style.backgroundColor = 'rgb(0 255 0 / 0.2)';
            } else {
              containerDiv.style.backgroundColor = 'rgb(255 0 0 / 0.2)';
              this.validResultInProgress = false;
            }
            this.varInitValue.set(expectedResult.name, currentValue);
          }
        }
      );
      if (scenario.length - 1 === this.testIndex) {
        if (this.validResultInProgress === true) {
          this.scenarioNameMap.get(
            this.testNameInProgress
          ).style.backgroundColor = 'rgb(0 255 0 / 0.2)';
        } else {
          this.scenarioNameMap.get(
            this.testNameInProgress
          ).style.backgroundColor = 'rgb(255 0 0 / 0.2)';
        }
        if (this.testsToBePlayed.length === 0) {
          this.debugToolService.setTestingRunning(false);
        }
        this.testNameInProgress = null;
      }
      this.testIndex++;
    }
  }

  protected extractExpected(
    expectedResult: IDebugScenarioExpectedResult
  ): string {
    let expected = expectedResult.expected;
    if (expectedResult.expectedType === KumuStateExpectedTypes.NUMBER) {
      expected = Number(expectedResult.expected).toFixed(2);
    } else if (
      expectedResult.expectedType === KumuStateExpectedTypes.CALCULATION
    ) {
      const arrExpected = expected.split(' ');
      arrExpected.forEach((valueKey) => {
        const val = this.varInitValue.get(valueKey);
        if (val !== undefined) {
          expected = expected.replace(valueKey, '' + val);
        }
      });
      expected = Number(eval(expected)).toFixed(2);
    }
    return expected;
  }

  protected extractActual(
    expectedResult: IDebugScenarioExpectedResult
  ): string {
    const currentVar = expectedResult.var;
    if (currentVar === undefined) {
      return null;
    }
    let currentValue;
    if (currentVar instanceof HtmlDualDiv) {
      if (
        expectedResult.expectedType === KumuStateExpectedTypes.NUMBER ||
        expectedResult.expectedType === KumuStateExpectedTypes.CALCULATION
      ) {
        currentValue =
          '' +
          Number(
            currentVar.getDiv(0).innerHTML.replace(/[^0-9.-]+/g, '')
          ).toFixed(2);
      } else {
        currentValue = currentVar.getDiv(0).innerHTML;
      }
    } else if (typeof currentVar === 'function') {
      currentValue = currentVar();
      if (typeof currentValue === 'number') {
        currentValue = '' + currentValue.toFixed(2);
      }
      // else if (typeof currentValue === 'string') {
      // }
    }
    return currentValue;
  }
}
