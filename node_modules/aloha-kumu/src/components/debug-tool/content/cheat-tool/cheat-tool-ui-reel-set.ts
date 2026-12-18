import { CheatToolContent } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-content';
import { CtSymbolReel } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-symbol-reel';
import cheatToolUiReelSetTemplate from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-ui-reel-set.html.ejs';
import { DebugToolComponent } from '@kumu/components/debug-tool/debug-tool-component';
import {
CtUiReelSetIds,
KumuCheatToolIds,
} from '@kumu/components/debug-tool/debug-tool-enums';
import { registry } from '@kumu/registry/registry';
import { renderTemplate } from '@kumu/utils';

/**
 * Ui to manage the reel base on the reelset from server
 */
export class CtUiReelSet {
  /** Cheat tool {@link CheatToolContent} */
  protected cheatTool: CheatToolContent;
  /** Current stop index in the set */
  protected stopIndex: number;
  /** Html input to set/display stopIndex */
  protected input: HTMLInputElement;
  /** Max stopIndex possible for the reel */
  protected max: number;
  /** Main div containing all the button */
  protected reelSetUiDiv: HTMLDivElement;
  /** Div containing the ui for searching */
  protected reelSetSearchDiv: HTMLDivElement;
  /** Select list for the result of the research */
  protected reelSetSearchSelect: HTMLSelectElement;
  /** Button to validate the result selected */
  protected buttonValidSearch: HTMLButtonElement;
  /** Is the Freespin mode is on or not */
  protected isFreespinReelset: boolean;
  /** Boolean if the research is new */
  protected newSearch: boolean;

  protected originalReelSet: string[];

  constructor(
    protected id: string,
    protected type: string,
    protected container: HTMLDivElement,
    protected reelIndex: number,
    protected reelSetSymbols: CtSymbolReel[],
    protected reelSet: string[],
    protected gap: number
  ) {
    this.cheatTool = registry.getComponent(DebugToolComponent).getCheatTool();

    const uiReelSetText = this.createContent();
    container.insertAdjacentHTML('beforeend', uiReelSetText);

    this.stopIndex = 0;
    this.max = this.reelSet.length;
    this.isFreespinReelset = false;

    const arrowUp = document.getElementById(
      CtUiReelSetIds.arrowUp + this.id
    ) as HTMLElement;
    arrowUp.addEventListener('click', () => {
      this.stopIndex = (this.stopIndex + 1) % this.max;
      this.updateReels();
    });

    const arrowDown = document.getElementById(
      CtUiReelSetIds.arrowDown + this.id
    ) as HTMLElement;
    arrowDown.addEventListener('click', () => {
      this.stopIndex--;
      if (this.stopIndex < 0) {
        this.stopIndex = this.max - 1;
      }
      this.updateReels();
    });

    const random = document.getElementById(
      CtUiReelSetIds.random + this.id
    ) as HTMLElement;
    random.addEventListener('click', () => {
      this.stopIndex = Math.floor(Math.random() * this.max);
      this.updateReels();
    });

    this.input = document.getElementById(
      CtUiReelSetIds.input + this.id
    ) as HTMLInputElement;
    this.input.addEventListener('change', () => {
      this.checkValue(Number(this.input.value));
      this.updateReels();
    });

    this.reelSetUiDiv = document.getElementById(
      CtUiReelSetIds.reelSetUi + this.id
    ) as HTMLDivElement;

    this.reelSetSearchDiv = document.getElementById(
      CtUiReelSetIds.searchDiv + this.id
    ) as HTMLDivElement;
    this.reelSetSearchDiv.style.display = 'none';

    this.reelSetSearchSelect = document.getElementById(
      CtUiReelSetIds.searchSelect + this.id
    ) as HTMLSelectElement;
    this.reelSetSearchSelect.addEventListener('click', () => {
      if (this.newSearch === true) {
        this.newSearch = false;
        this.reelSetSearchSelect.selectedIndex = -1;
      }
    });
    this.reelSetSearchSelect.addEventListener('change', () => {
      this.stopIndex = Number(this.reelSetSearchSelect.value);
      this.buttonValidSearch.style.display = 'flex';
      this.updateReels();
    });

    this.buttonValidSearch = document.getElementById(
      CtUiReelSetIds.searchValid + this.id
    ) as HTMLButtonElement;
    this.buttonValidSearch.addEventListener('click', () => {
      this.hideSearch();
    });

    this.reelSetSymbols.forEach((symbol: CtSymbolReel) => {
      symbol.getParent().addEventListener('click', () => {
        this.updateSearch();
      });
    });
    this.updateReels();
  }

  /**
   * Create the string for the content to be inserted as HTML
   * @returns The string of the HTML to insert
   */
  protected createContent(): string {
    return renderTemplate(cheatToolUiReelSetTemplate, {
      reel_set_ui_id: CtUiReelSetIds.reelSetUi + this.id,
      arrow_up_id: CtUiReelSetIds.arrowUp + this.id,
      random_id: CtUiReelSetIds.random + this.id,
      input_id: CtUiReelSetIds.input + this.id,
      input_max: this.max - 1,
      arrow_down_id: CtUiReelSetIds.arrowDown + this.id,
      reel_set_search_id: CtUiReelSetIds.searchDiv + this.id,
      reel_set_select_search_id: CtUiReelSetIds.searchSelect + this.id,
      reel_set_search_valid_id: CtUiReelSetIds.searchValid + this.id,
    });
  }

  /**
   * Access the type of the reel
   * @returns Type
   */
  public getType(): string {
    return this.type;
  }

  /**
   * Access the type of the reel
   * @returns index of the reel
   */
  public getReelIndex(): number {
    return this.reelIndex;
  }

  /**
   * Access the stop index of the reel
   * @returns Current stop index
   */
  public getStopIndex(): number {
    return this.stopIndex;
  }

  /**
   * Access if searching is on or not
   * @returns Is searching
   */
  public isSearching(): boolean {
    return this.reelSetUiDiv.style.display === 'none';
  }

  /**
   * Access is freespin mode
   * @returns Is Freespin
   */
  public isFreespin(): boolean {
    return this.isFreespinReelset;
  }

  /**
   * Update the reel for the stop index and reelset
   * @param stopIndex - Stop index
   * @param reelset - Reelset to use
   * @param isCascade - Cascade spin or not
   */
  public updateReelSetFromSpin(
    stopIndex: number,
    reelset: string[],
    isFreespin: boolean,
    symbolRemovals: string[]
  ) {
    this.stopIndex = stopIndex;
    this.updateReelSet(reelset, isFreespin, symbolRemovals);
    this.hideSearch();
  }

  /**
   * Update reelset with a new one
   * @param newReelset - Reelset to use
   * @param isFreespin - Freespin mode or not
   * @param isCascade - Cascade spin or not
   */
  public updateReelSet(
    newReelset: string[],
    isFreespin: boolean,
    symbolRemovals: string[]
  ) {
    this.isFreespinReelset = isFreespin;
    this.originalReelSet = newReelset;
    this.filterReelSetWithRemoval(symbolRemovals);
  }

  public filterReelSetWithRemoval(idsToRemove: string[]): void {
    if (idsToRemove.length === 0) {
      this.reelSet = this.originalReelSet;
    } else {
      this.reelSet = this.originalReelSet.filter((id) => {
        return !idsToRemove.includes(id);
      });
    }

    this.max = this.reelSet.length;
    this.input.max = '' + (this.max - 1);
    this.checkValue(this.stopIndex);
    this.updateReels();
    this.hideSearch();
  }

  /**
   * Update reels with the current stopIndex
   */
  protected updateReels() {
    this.input.value = '' + this.stopIndex;
    this.reelSetSymbols.forEach((ctSymbol: CtSymbolReel, key: number) => {
      const i = (this.stopIndex + key + this.gap) % this.max;
      ctSymbol.setImageSrc(this.reelSet[i]);
    });
  }

  /**
   * Hide search UI when result selected
   */
  protected hideSearch() {
    this.reelSetUiDiv.style.display = 'flex';
    this.reelSetSearchDiv.style.display = 'none';
    this.input.value = '' + this.stopIndex;
    this.reelSetSearchSelect.innerHTML = '';
  }

  /** Check the as a stop index */
  protected checkValue(value: number): void {
    if (value >= this.max) {
      value = this.max - 1;
    } else if (value < 0) {
      value = 0;
    }
    this.input.value = '' + value;
    this.stopIndex = value;
  }

  /**
   * Make a search and update the result list
   */
  protected updateSearch() {
    this.reelSetUiDiv.style.display = 'none';
    this.buttonValidSearch.style.display = 'none';
    this.reelSetSearchDiv.style.display = 'flex';
    this.reelSetSearchSelect.innerHTML = '';
    const needle: string[] = [];
    this.reelSetSymbols.forEach((symbol: CtSymbolReel) => {
      needle.push(symbol.getSymbolId());
    });
    const result: number[] = [];
    const nbSpecialSymbol: number[] = [];
    for (let i = 0; i < this.reelSet.length; i++) {
      for (let j = 0; j < needle.length; j++) {
        if (
          KumuCheatToolIds.RESEARCH_ANY_SYMBOL_ID === needle[j] ||
          this.reelSet[i + j] === needle[j]
        ) {
          if (KumuCheatToolIds.RESEARCH_ANY_SYMBOL_ID === needle[j]) {
            if (nbSpecialSymbol[i] === undefined) {
              nbSpecialSymbol[i] = 0;
            }
            nbSpecialSymbol[i] = nbSpecialSymbol[i] + 1;
          }
          if (result[i] === undefined) {
            result[i] = 0;
          }
          result[i] = result[i] + 1;
        }
      }
    }
    const reversedResult: number[][] = [];
    result.forEach((value: number, key: number) => {
      if (value > 1) {
        if (reversedResult[value] === undefined) {
          reversedResult[value] = [];
        }
        reversedResult[value].push(key - this.gap);
      }
    });
    reversedResult.forEach((groupindexes: number[], key: number) => {
      if (nbSpecialSymbol[key] === this.reelSetSymbols.length) {
        return;
      }
      groupindexes.forEach((value: number) => {
        let percent;
        if (nbSpecialSymbol[key] !== undefined) {
          const nbSpecial = nbSpecialSymbol[key];
          percent =
            ((key - nbSpecial) / (this.reelSetSymbols.length - nbSpecial)) *
            100;
        } else {
          percent = (key / this.reelSetSymbols.length) * 100;
        }
        if (percent === 0) {
          return;
        }

        const option = document.createElement('option');
        option.text = `${value} (${Math.floor(percent)}%)`;
        option.value = '' + value;

        this.reelSetSearchSelect.add(option, this.reelSetSearchSelect[0]);
      });
    });
    this.reelSetSearchSelect.selectedIndex = 0;
    this.newSearch = true;
  }
}
