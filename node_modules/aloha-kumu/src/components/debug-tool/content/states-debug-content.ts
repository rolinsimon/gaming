import { AbstractDebugContent } from '@kumu/components/debug-tool/content/abstract-debug-content';
import {
ATT_HTML_TITLE,
KumuDebugContentIds,
KumuStateIds,
KumuStateValues,
} from '@kumu/components/debug-tool/debug-tool-enums';
import gsap from 'gsap';

import { KumuUiButton } from '@kumu/components/html/ui/ui-component-enums';
import { UISpinButton } from '@kumu/components/html/ui/ui-spin-button';
import { DebugToolService } from '@kumu/services/debug-tool/debug-tool-service';
import {
StateEventSuffix,
StateServiceEvent,
} from '@kumu/services/services-enums';
import { IStateProps } from '@kumu/services/services-interfaces';
import { State } from '@kumu/services/state/state';
import { StateService } from '@kumu/services/state/state-service';
import { Log,renderTemplate } from '@kumu/utils';
import { IDebugStateBreakpoint } from '../debug-tool-interfaces';

import stateContainerTemplate from '@kumu/components/debug-tool/content/states-container.html.ejs';
import statesDebugTemplate from '@kumu/components/debug-tool/content/states-debug-content.html.ejs';
import { HtmlDualButton } from '@kumu/global/classes/html/html-dual-button';
import { registry } from '@kumu/registry/registry';
import { EventsService } from '@kumu/services/events/events-service';

const svgns = 'http://www.w3.org/2000/svg';

/**
 * Tool to display data about states of the game ?
 */
export class StatesDebugContent extends AbstractDebugContent {
  /** StateService {@link StateService} */
  protected stateService: StateService;
  protected statesDisplay: HTMLDivElement;
  protected states: Map<string, State<IStateProps>>;
  protected divStatesMap: Map<string, HTMLDivElement>;
  protected svgStatesMap: Map<string, SVGSVGElement>;
  protected transitionTypesMap: Map<string, HTMLInputElement>;
  protected centreCircle: { x: number; y: number };
  protected statesDisplayLine: HTMLDivElement;
  protected selectedStateNameContainer: HTMLDivElement;
  protected queueEnteringState: string[];
  protected playingEnteringState: boolean;
  protected testButtons: Map<KumuUiButton, HtmlDualButton>;
  protected breakpointsMap: Map<string, IDebugStateBreakpoint>;
  protected checkboxEnterBreakpoint: HTMLInputElement;
  protected checkboxExitBreakpoint: HTMLInputElement;

  constructor(
    id: string,
    contentContainer: HTMLDivElement,
    tabContainer: HTMLDivElement,
    tabAsset: string
  ) {
    super(id, contentContainer, tabContainer, tabAsset);
    this.divStatesMap = new Map();
    this.svgStatesMap = new Map();
    this.breakpointsMap = new Map();
    this.queueEnteringState = [];
  }

  public init(): void {
    if (__DEBUG__ || __STAGING__) {
      this.debugToolService = registry.getService(DebugToolService);
      this.stateService = registry.getService(StateService);
      this.eventsService = registry.getService(EventsService);
      this.states = this.stateService.getAllStates();
      this.initBreakpoints();
      this.generatesStatesDivs();
      this.generatesLines();
    }
  }

  protected initComponentAndServices(): void {}

  protected createContent(): string {
    return renderTemplate(statesDebugTemplate, {
      content_id: KumuDebugContentIds.STATES,
      content_title: ATT_HTML_TITLE,
      display_states_id: KumuStateIds.DISPLAY,
      display_breakpoint_id: KumuStateIds.DISPLAY_BREAKPOINTS,
      display_line_id: KumuStateIds.DISPLAY_LINE,
      display_width: KumuStateValues.DISPLAY_WIDTH,
      display_height: KumuStateValues.DISPLAY_HEIGHT,
      style_on_start: KumuStateValues.CLASS_LINE_ON_START,
      style_on_complete: KumuStateValues.CLASS_LINE_ON_COMPLETE,
      style_on_alternate: KumuStateValues.CLASS_LINE_ON_ALTERNATE,
      style_on_skip: KumuStateValues.CLASS_LINE_ON_SKIP,
      style_on_error: KumuStateValues.CLASS_LINE_ON_ERROR,
      checkbox_on_complete: KumuStateIds.CHECKBOX_ON_COMPLETE,
      checkbox_on_alternate: KumuStateIds.CHECKBOX_ON_ALTERNATE,
      checkbox_on_skip: KumuStateIds.CHECKBOX_ON_SKIP,
      checkbox_on_error: KumuStateIds.CHECKBOX_ON_ERROR,
      display_actions_button_id: KumuStateIds.TEST_BUTTON_CONTAINER,
      test_spin_class: KumuStateIds.TEST_BUTTON_SPIN,
      selected_state_id: KumuStateIds.SELECTED_STATE,
      checkbox_state_enter: KumuStateIds.CHECKBOX_ENTER_BREAKPOINT,
      checkbox_state_exist: KumuStateIds.CHECKBOX_EXIT_BREAKPOINT,
    });
  }

  protected initHtmlElements(): void {
    if (__DEBUG__ || __STAGING__) {
      this.statesDisplay = document.getElementById(
        KumuStateIds.DISPLAY
      ) as HTMLDivElement;
      this.statesDisplay.style.width = KumuStateValues.DISPLAY_WIDTH + 'px';
      this.statesDisplay.style.height = KumuStateValues.DISPLAY_HEIGHT + 'px';

      this.selectedStateNameContainer = document.getElementById(
        KumuStateIds.SELECTED_STATE
      ) as HTMLDivElement;

      this.statesDisplayLine = document.getElementById(
        KumuStateIds.DISPLAY_LINE
      ) as HTMLDivElement;
      this.statesDisplayLine.style.width = KumuStateValues.DISPLAY_WIDTH + 'px';
      this.statesDisplayLine.style.height =
        KumuStateValues.DISPLAY_HEIGHT + 'px';

      this.transitionTypesMap = new Map();
      const checkboxComplete = document.getElementById(
        KumuStateIds.CHECKBOX_ON_COMPLETE
      ) as HTMLInputElement;
      this.transitionTypesMap.set(
        StateEventSuffix.onComplete,
        checkboxComplete
      );

      const checkboxAlternate = document.getElementById(
        KumuStateIds.CHECKBOX_ON_ALTERNATE
      ) as HTMLInputElement;
      this.transitionTypesMap.set(
        StateEventSuffix.onAlternate,
        checkboxAlternate
      );

      const checkboxSkip = document.getElementById(
        KumuStateIds.CHECKBOX_ON_SKIP
      ) as HTMLInputElement;
      this.transitionTypesMap.set(StateEventSuffix.onSkip, checkboxSkip);

      const checkboxError = document.getElementById(
        KumuStateIds.CHECKBOX_ON_ERROR
      ) as HTMLInputElement;
      this.transitionTypesMap.set(StateEventSuffix.onError, checkboxError);

      const testBtnContainer = document.getElementById(
        KumuStateIds.TEST_BUTTON_CONTAINER
      ) as HTMLDivElement;
      this.testButtons = new Map();
      try {
        this.testButtons.set(
          KumuUiButton.SPIN,
          new UISpinButton(testBtnContainer, KumuStateIds.TEST_BUTTON_SPIN)
        );
      } catch (error) {
        Log.w(
          '[StatesDebugContent] Spin test button disabled because it could not be configured.',
          error
        );
      }

      this.checkboxEnterBreakpoint = document.getElementById(
        KumuStateIds.CHECKBOX_ENTER_BREAKPOINT
      ) as HTMLInputElement;
      this.checkboxEnterBreakpoint.addEventListener('change', () => {
        this.onCheckboxBreakpointChange(this.checkboxEnterBreakpoint);
      });

      this.checkboxExitBreakpoint = document.getElementById(
        KumuStateIds.CHECKBOX_EXIT_BREAKPOINT
      ) as HTMLInputElement;
      this.checkboxExitBreakpoint.addEventListener('change', () => {
        this.onCheckboxBreakpointChange(this.checkboxExitBreakpoint);
      });
    }
  }

  protected createListeners(): void {
    if (__DEBUG__ || __STAGING__) {
      this.eventsService.router.on(
        StateServiceEvent.onEnterState,
        (stateName: string) => {
          this.queueEnteringState.push(stateName);
          this.playEnteringStates();
        }
      );
      this.eventsService.router.on(
        StateServiceEvent.onEnterStateBreakpoint,
        (stateName: string) => {
          this.activateBreakpoint(stateName, true);
        }
      );
      this.eventsService.router.on(
        StateServiceEvent.onExitStateBreakpoint,
        (stateName: string) => {
          this.activateBreakpoint(stateName, false);
        }
      );

      this.transitionTypesMap.forEach((checkBox: HTMLInputElement) => {
        checkBox.addEventListener('click', (event: Event) => {
          event.stopPropagation();
          this.refreshLinesOpacity();
        });
      });

      this.statesDisplay.addEventListener('click', (event: Event) => {
        event.stopPropagation();
        this.highlightStateDiv('');
      });

      window.addEventListener('keydown', (event: KeyboardEvent) => {
        if (event.key === 'b' || event.key === 'B') {
          this.stateService.callAfterBreakpointFunction();
          gsap.globalTimeline.timeScale(1);
        }
      });
    }
  }

  protected async activateBreakpoint(
    state: string,
    entering: boolean
  ): Promise<void> {
    if (__DEBUG__ || __STAGING__) {
      Log.d(
        `[StatesDebugContent.activateBreakpoint] : Breakpoint on ${state} on ${entering ? 'enter' : 'exit'}`
      );
      this.highlightStateDiv(state);
      gsap.globalTimeline.timeScale(0.001);
      this.breakpointsMap.forEach(
        (breakpoints: IDebugStateBreakpoint, statename: string) => {
          if (
            breakpoints.onEnterSvg === null ||
            breakpoints.onEnterSvg === null
          ) {
            return;
          }

          const enterCircle = breakpoints.onEnterSvg.firstElementChild
            .firstElementChild as SVGCircleElement;
          const exitCircle = breakpoints.onExitSvg.firstElementChild
            .firstElementChild as SVGCircleElement;
          if (state === statename) {
            if (entering === true) {
              enterCircle.style.fill =
                KumuStateValues.HIGHLIGHT_COLOR_BREAKPOINT;
              exitCircle.style.fill = KumuStateValues.DEFAULT_COLOR_BREAKPOINT;
            } else {
              enterCircle.style.fill = KumuStateValues.DEFAULT_COLOR_BREAKPOINT;
              exitCircle.style.fill =
                KumuStateValues.HIGHLIGHT_COLOR_BREAKPOINT;
            }
          } else {
            enterCircle.style.fill = KumuStateValues.DEFAULT_COLOR_BREAKPOINT;
            exitCircle.style.fill = KumuStateValues.DEFAULT_COLOR_BREAKPOINT;
          }
        }
      );
    }
  }

  protected playEnteringStates(): void {
    if (this.playingEnteringState === true) {
      return;
    }
    this.playingEnteringState = true;
    const state = this.queueEnteringState.shift();
    this.highlightStateDiv(state);
    gsap.delayedCall(KumuStateValues.DELAY_ENTERING_STATE, () => {
      this.playingEnteringState = false;
      if (this.queueEnteringState.length !== 0) {
        this.playEnteringStates();
      }
    });
  }

  protected initBreakpoints(): void {
    const storageBreakpoints = localStorage.getItem(
      KumuStateIds.STORAGE_BREAKPOINTS
    );
    if (storageBreakpoints !== null) {
      const breakpoints = storageBreakpoints.split(
        KumuStateValues.SEPARATOR_STORAGE_STATE
      );
      breakpoints.forEach((breakpoint: string) => {
        const breakpointValues = breakpoint.split(
          KumuStateValues.SEPARATOR_STORAGE_BREAKPOINT
        );
        if (breakpointValues.length !== 3) {
          return;
        }

        const name = breakpointValues[0];

        this.breakpointsMap.set(name, {
          onEnter: breakpointValues[1] === '1',
          onEnterSvg: null,
          onExit: breakpointValues[2] === '1',
          onExitSvg: null,
        });
      });
    }
  }

  protected generatesStatesDivs(): void {
    if (__DEBUG__ || __STAGING__) {
      const angle = 360 / this.states.size;
      let point = {
        x: KumuStateValues.RADIUS + KumuStateValues.STATE_DIV_WIDTH / 2,
        y: 0,
      };
      this.centreCircle = {
        x: point.x,
        y: point.y + KumuStateValues.RADIUS,
      };
      let i = 0;
      let previousDiv: HTMLDivElement;

      this.states.forEach((state: State<IStateProps>, name: string) => {
        const container = renderTemplate(stateContainerTemplate, {
          state_container_id: KumuStateIds.DIV_PREFIX_ID + name,
          state_name: name,
          enter_breakpoint_suffix: KumuStateIds.ENTER_BREAKPOINT_SUFFIX,
          exit_breakpoint_suffix: KumuStateIds.EXIT_BREAKPOINT_SUFFIX,
          color_breakpoint: KumuStateValues.DEFAULT_COLOR_BREAKPOINT,
        });
        this.statesDisplay.insertAdjacentHTML('beforeend', container);

        let stateBreakPoint = this.breakpointsMap.get(name);
        if (stateBreakPoint === undefined) {
          stateBreakPoint = {
            onEnter: false,
            onEnterSvg: null,
            onExit: false,
            onExitSvg: null,
          };
        }
        stateBreakPoint.onEnterSvg = document.getElementById(
          KumuStateIds.DIV_PREFIX_ID +
            name +
            KumuStateIds.ENTER_BREAKPOINT_SUFFIX
        ) as HTMLDivElement;

        stateBreakPoint.onExitSvg = document.getElementById(
          KumuStateIds.DIV_PREFIX_ID +
            name +
            KumuStateIds.EXIT_BREAKPOINT_SUFFIX
        ) as HTMLDivElement;
        this.breakpointsMap.set(name, stateBreakPoint);
        this.updateSelectedBreakpoints(name);
        state.setBreakpoints(stateBreakPoint.onEnter, stateBreakPoint.onExit);

        const stateDiv = document.getElementById(
          KumuStateIds.DIV_PREFIX_ID + name
        ) as HTMLDivElement;
        stateDiv.style.width = KumuStateValues.STATE_DIV_WIDTH + 'px';
        stateDiv.style.height = KumuStateValues.STATE_DIV_HEIGHT + 'px';

        if (this.divStatesMap.size === 0) {
          stateDiv.style.top = point.y + 'px';
          stateDiv.style.left = point.x + 'px';
          stateDiv.setAttribute(KumuStateIds.DATA_POINT_X, '' + point.x);
          stateDiv.setAttribute(KumuStateIds.DATA_POINT_Y, '' + point.y);
        } else {
          const previousY = Number(
            previousDiv.getAttribute(KumuStateIds.DATA_POINT_Y)
          );
          let newX: number;
          let newY: number;
          if (i < this.states.size / 2 - 1) {
            newX = point.x + KumuStateValues.STATE_DIV_HEIGHT;
            newY =
              previousY +
              KumuStateValues.STATE_DIV_HEIGHT +
              KumuStateValues.STATE_DIV_SPACE;
          } else if (i < this.states.size / 2) {
            newX = point.x;
            newY =
              previousY +
              KumuStateValues.STATE_DIV_HEIGHT +
              KumuStateValues.STATE_DIV_SPACE;
          } else {
            newX = point.x - KumuStateValues.STATE_DIV_HEIGHT;
            newY =
              previousY -
              KumuStateValues.STATE_DIV_HEIGHT -
              KumuStateValues.STATE_DIV_SPACE;
          }
          // newX = point.x + KumuStateValues.STATE_DIV_HEIGHT;
          stateDiv.style.left = newX + 'px';
          stateDiv.style.top = newY + 'px';
          stateDiv.setAttribute(KumuStateIds.DATA_POINT_X, '' + newX);
          stateDiv.setAttribute(KumuStateIds.DATA_POINT_Y, '' + newY);
          i++;
        }
        previousDiv = stateDiv;
        this.divStatesMap.set(name, stateDiv);
        const clone: HTMLDivElement = stateDiv.cloneNode(
          true
        ) as HTMLDivElement;
        clone.innerHTML = '';
        clone.style.borderWidth = '0px';
        this.statesDisplay.insertAdjacentElement('afterbegin', clone);

        point = this.rotate(point, this.centreCircle, -angle);
      });
    }
  }

  protected generatesLines(): void {
    if (__DEBUG__ || __STAGING__) {
      this.divStatesMap.forEach((divState: HTMLDivElement, name: string) => {
        const svgElem = document.createElementNS(svgns, 'svg');
        svgElem.style.width = KumuStateValues.DISPLAY_WIDTH + 'px';
        svgElem.style.height = KumuStateValues.DISPLAY_HEIGHT + 'px';
        svgElem.classList.add(...['absolute', 'top-0', 'left-[10rem]']);

        this.svgStatesMap.set(name, svgElem);
        divState.addEventListener('click', (event: Event) => {
          event.stopPropagation();
          this.highlightStateDiv(name);
        });
        this.statesDisplayLine.appendChild(svgElem);

        const startingLine = document.createElementNS(svgns, 'line');
        startingLine.setAttribute('style', KumuStateValues.CLASS_LINE_ON_START);
        const originPoint = {
          x:
            Number(divState.getAttribute(KumuStateIds.DATA_POINT_X)) +
            KumuStateValues.STATE_DIV_WIDTH / 2,
          y:
            Number(divState.getAttribute(KumuStateIds.DATA_POINT_Y)) +
            KumuStateValues.STATE_DIV_HEIGHT / 2,
        };
        startingLine.setAttribute('x1', '' + originPoint.x);
        startingLine.setAttribute('y1', '' + originPoint.y);

        const endPoint = {
          x: this.centreCircle.x + KumuStateValues.STATE_DIV_WIDTH / 2,
          y: this.centreCircle.y + KumuStateValues.STATE_DIV_HEIGHT / 2,
        };
        const midPoint = {
          x: originPoint.x + (endPoint.x - originPoint.x) * 0.4,
          y: originPoint.y + (endPoint.y - originPoint.y) * 0.4,
        };
        startingLine.setAttribute('x2', '' + midPoint.x);
        startingLine.setAttribute('y2', '' + midPoint.y);
        svgElem.appendChild(startingLine);

        const state = this.states.get(name);
        const transitions = state.getTransition();
        for (const [transitionType, transitionStateName] of Object.entries(
          transitions
        )) {
          this.generatesTransitionLines(
            transitionStateName,
            transitionType as StateEventSuffix,
            svgElem,
            midPoint
          );
        }
      });
    }
  }

  protected generatesTransitionLines(
    stateName: string,
    transitionType: StateEventSuffix,
    svgContainer: SVGSVGElement,
    startPoint: { x: number; y: number }
  ): void {
    if (__DEBUG__ || __STAGING__) {
      const onCompleteDivState = this.divStatesMap.get(stateName);
      if (onCompleteDivState !== undefined) {
        const onCompleteLine = document.createElementNS(svgns, 'line');
        onCompleteLine.setAttribute('x1', '' + startPoint.x);
        onCompleteLine.setAttribute('y1', '' + startPoint.y);
        const finalPoint = {
          x:
            Number(onCompleteDivState.getAttribute(KumuStateIds.DATA_POINT_X)) +
            KumuStateValues.STATE_DIV_WIDTH / 2,
          y:
            Number(onCompleteDivState.getAttribute(KumuStateIds.DATA_POINT_Y)) +
            KumuStateValues.STATE_DIV_HEIGHT / 2,
        };

        onCompleteLine.setAttribute('x2', '' + finalPoint.x);
        onCompleteLine.setAttribute('y2', '' + finalPoint.y);
        onCompleteLine.setAttribute(KumuStateIds.LINE_TYPE, transitionType);
        switch (transitionType) {
          case StateEventSuffix.onComplete: {
            onCompleteLine.setAttribute(
              'style',
              KumuStateValues.CLASS_LINE_ON_COMPLETE
            );
            break;
          }
          case StateEventSuffix.onAlternate: {
            onCompleteLine.setAttribute(
              'style',
              KumuStateValues.CLASS_LINE_ON_ALTERNATE
            );
            break;
          }
          case StateEventSuffix.onSkip: {
            onCompleteLine.setAttribute(
              'style',
              KumuStateValues.CLASS_LINE_ON_SKIP
            );
            break;
          }
          case StateEventSuffix.onError: {
            onCompleteLine.setAttribute(
              'style',
              KumuStateValues.CLASS_LINE_ON_ERROR
            );
            break;
          }
          default: {
            Log.throw(`Unknow transition type named ${transitionType}`);
          }
        }
        svgContainer.appendChild(onCompleteLine);
      }
    }
  }

  protected highlightStateDiv(selectedName: string) {
    if (__DEBUG__ || __STAGING__) {
      const arrStateLinked: string[] = [];
      this.updateSelectedStateLogs(selectedName);
      this.divStatesMap.forEach((divState: HTMLDivElement, name: string) => {
        if (selectedName === '') {
          divState.style.opacity = KumuStateValues.OPACITY_FULL;
          this.svgStatesMap.get(name).style.opacity =
            KumuStateValues.OPACITY_FULL;
        } else if (selectedName === name) {
          divState.style.opacity = KumuStateValues.OPACITY_FULL;
          this.svgStatesMap.get(name).style.opacity =
            KumuStateValues.OPACITY_FULL;

          const state = this.states.get(name); //eslint-disable-next-line @typescript-eslint/no-unused-vars
          for (const [transitionType, transitionStateName] of Object.entries(
            state.getTransition()
          )) {
            arrStateLinked.push(transitionStateName);
          }
        } else {
          divState.style.opacity = KumuStateValues.OPACITY_HIDDEN_STATES;
          this.svgStatesMap.get(name).style.opacity =
            KumuStateValues.OPACITY_HIDDEN_LINES;
        }
      });
      arrStateLinked.forEach((stateName: string) => {
        const state = this.divStatesMap.get(stateName);
        if (state) {
          state.style.opacity = KumuStateValues.OPACITY_LINKED;
        }
      });
    }
  }

  protected updateSelectedStateLogs(selectedName: string) {
    if (__DEBUG__ || __STAGING__) {
      this.selectedStateNameContainer.innerHTML = selectedName;
      if (selectedName === '') {
        return;
      }
      const breakpoints = this.breakpointsMap.get(selectedName);
      if (breakpoints !== undefined) {
        this.checkboxEnterBreakpoint.checked = breakpoints.onEnter;
        this.checkboxExitBreakpoint.checked = breakpoints.onExit;
      }
    }
  }

  protected recordCheckboxStatus() {
    let record: string = '';
    this.breakpointsMap.forEach(
      (breakpoints: IDebugStateBreakpoint, name: string) => {
        record =
          record +
          name +
          KumuStateValues.SEPARATOR_STORAGE_BREAKPOINT +
          +breakpoints.onEnter +
          KumuStateValues.SEPARATOR_STORAGE_BREAKPOINT +
          +breakpoints.onExit +
          KumuStateValues.SEPARATOR_STORAGE_STATE;
      }
    );
    localStorage.setItem(KumuStateIds.STORAGE_BREAKPOINTS, record);
  }

  protected updateSelectedBreakpoints(selectedName: string) {
    const breakpoints = this.breakpointsMap.get(selectedName);
    breakpoints.onEnterSvg.style.opacity = '' + +(breakpoints.onEnter === true);
    breakpoints.onExitSvg.style.opacity = '' + +(breakpoints.onExit === true);
  }

  protected onCheckboxBreakpointChange(checkbox: HTMLInputElement) {
    if (__DEBUG__ || __STAGING__) {
      if (this.selectedStateNameContainer.innerHTML === '') {
        return;
      }
      const selectedName = this.selectedStateNameContainer.innerHTML;
      const breakpoints = this.breakpointsMap.get(selectedName);
      if (checkbox.id === KumuStateIds.CHECKBOX_ENTER_BREAKPOINT) {
        breakpoints.onEnter = checkbox.checked;
        this.updateSelectedBreakpoints(selectedName);
      }
      if (checkbox.id === KumuStateIds.CHECKBOX_EXIT_BREAKPOINT) {
        breakpoints.onExit = checkbox.checked;
        this.updateSelectedBreakpoints(selectedName);
      }
      const state = this.states.get(selectedName);
      state.setBreakpoints(breakpoints.onEnter, breakpoints.onExit);
      this.recordCheckboxStatus();
    }
  }

  protected refreshLinesOpacity() {
    if (__DEBUG__ || __STAGING__) {
      this.svgStatesMap.forEach((svgContainer: SVGSVGElement) => {
        const arrLines = Array.from(svgContainer.children) as SVGLineElement[];
        arrLines.forEach((line: SVGLineElement) => {
          const transitionType = line.getAttribute(KumuStateIds.LINE_TYPE);
          const typeCheckBox = this.transitionTypesMap.get(transitionType);
          if (typeCheckBox === undefined || typeCheckBox.checked === true) {
            line.style.opacity = KumuStateValues.OPACITY_FULL;
          } else {
            line.style.opacity = KumuStateValues.OPACITY_NONE;
          }
        });
      });
    }
  }

  protected rotate(
    point: { x: number; y: number },
    center: { x: number; y: number },
    angle: number
  ) {
    if (__DEBUG__ || __STAGING__) {
      angle *= Math.PI / 180;
      const xM = point.x - center.x;
      const yM = point.y - center.y;
      const x = xM * Math.cos(angle) + yM * Math.sin(angle) + center.x;
      const y = -xM * Math.sin(angle) + yM * Math.cos(angle) + center.y;
      return { x: Math.round(x), y: Math.round(y) };
    }
  }
}
