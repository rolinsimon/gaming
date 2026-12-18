import { randomRangeInt, wrappedIndex } from '@kumu/utils';

export class ReelStrip {
  protected index: number;
  protected symbols: string[];
  protected resultSymbols: string[];
  protected disallowed: string[];
  protected weightedSymbols: string[];

  constructor(symbols: string[], index: number = 0, weightedSymbols: string[]) {
    this.index = index;
    this.symbols = symbols;
    this.weightedSymbols = weightedSymbols;
    this.resultSymbols = [];
    this.disallowed = [];
  }

  public disallow(...ids: string[]): void {
    ids.forEach((id) => {
      if (!this.disallowed.includes(id)) {
        this.disallowed.push(id);
      }
    });
  }

  public allowAll(): void {
    this.disallowed.length = 0;
  }

  public setIndex(index: number): void {
    const newIndex = wrappedIndex(index, this.symbols.length);
    this.index = newIndex;
  }

  public setResultSymbols(symbols: string[]): void {
    this.resultSymbols = symbols;
  }

  public pushResultSymbols(symbols: string[]): void {
    this.resultSymbols.push(...symbols);
  }

  public getSymbol(index: number): string {
    return this.symbols[index] || this.getRandomWeightedSymbol();
  }

  public getSymbols(start: number, end: number): string[] {
    return this.symbols.slice(start, end);
  }

  public getIndex(): number {
    return this.index;
  }

  public current(): string {
    return this.symbols[this.index] || this.getRandomWeightedSymbol();
  }

  public next(): string {
    this.setIndex(this.index + 1);

    if (this.resultSymbols.length) {
      return this.resultSymbols.shift();
    }

    let id = this.current();
    while (this.disallowed.includes(id)) {
      this.setIndex(this.index + 1);
      id = this.current();
    }

    return id;
  }

  public prev(): string {
    this.setIndex(this.index - 1);

    if (this.resultSymbols.length) {
      return this.resultSymbols.pop();
    }

    let id = this.current();
    while (this.disallowed.includes(id)) {
      this.setIndex(this.index - 1);
      id = this.current();
    }

    return id;
  }

  public getRandomWeightedSymbol(): string {
    const allowedSymbols = this.weightedSymbols.filter(
      (symbol) => !this.disallowed.includes(symbol)
    );
    return allowedSymbols[
      randomRangeInt(0, allowedSymbols.length - 1)
    ];
  }
}
