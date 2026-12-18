import { IReelsProps, KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuSymbolId } from '@kumu/core-enums';
import { registry } from '@kumu/registry/registry';
import { KumuCardResult } from '@kumu/services/comms/data/wins/kumu-card-win';
import {
  CardWinFixtureMock,
  FixtureMock,
  FreeSpinWinFixtureMock,
  IKmsFixtureMockDefinition,
  IKmsFixtureSpin,
  IKmsFixtureWagerResponse,
  IKmsMockLibrary,
  IKmsMockResponse,
  LineWinFixtureMock,
  PackLuckWinFixtureMock,
  RemoveFixtureMock,
  TransformFixtureMock,
  WayWinFixtureMock,
  WinFixtureMock,
  WinPositionFixtureMock,
} from '@kumu/services/comms/protocol/kms/kms-types';
import {
  KmsRawFreeSpinsData,
  KmsRawReelData,
  KmsRawRemoveData,
  KmsRawResponseData,
  KmsRawSpinType,
  KmsRawTransformData,
  KmsRawWinData,
} from '@kumu/services/comms/schema/raw/kms/kms-raw-response-schema';
import { KumuAction } from '@kumu/services/comms/schema/request/kumu-action-data';
import {
  KumuSymbolPosition,
  KumuWinDirection,
} from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { DebugToolService } from '@kumu/services/debug-tool/debug-tool-service';

type StandardReelSymbols = string[];
export class KmsMocksFactory {
  /** Debut tool Service {@link DebugToolService} */
  protected debugToolService: DebugToolService;
  protected moneyBeltSymbolCount: number;
  protected standardReelCount: number;
  protected standardReelSymbolCount: number;
  protected knownDustinSymbolIds: Set<string>;

  constructor(
    protected gameReelsProps: IReelsProps,
    protected packLuckProperties?: Record<string, KumuCardResult>,
    mockImports?: Record<string, () => Promise<unknown>>,
  ) {
    this.debugToolService = registry.getService(DebugToolService);
    this.moneyBeltSymbolCount =
      gameReelsProps.boosterBeltReels.reelsDefault.windowSize;
    this.standardReelCount = gameReelsProps.standardReels.reels.length;
    this.standardReelSymbolCount =
      gameReelsProps.standardReels.reelsDefault.windowSize;
    const boosterBeltSymbolIds = Object.keys(
      gameReelsProps.boosterBeltReels.reelsDefault.symbols,
    );
    const reelsSymbolIds = Object.keys(
      gameReelsProps.standardReels.reelsDefault.symbols,
    );
    this.knownDustinSymbolIds = new Set([
      ...boosterBeltSymbolIds,
      ...reelsSymbolIds,
    ]);
    this.importKmsMocks(mockImports);
  }

  /**
   *
   * @param mockImports - If empty import default folder '\@game/debug/kms/mocks/*'
   * @returns Array of mock response to send to factory.createMock()
   */
  public importKmsMocks(
    mockImports?: Record<string, () => Promise<unknown>>,
  ): IKmsFixtureMockDefinition[] {
    const mockResponse: IKmsFixtureMockDefinition[] = [];

    if (mockImports === undefined) {
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      mockImports = import.meta.glob('@game/debug/kms/mocks/*');
    }

    Object.values(mockImports).forEach((fileImport) => {
      fileImport().then((module) => {
        Object.values(module).forEach((mockDefinition) => {
          const mock: IKmsMockResponse = this.createMock(mockDefinition);
          this.debugToolService.registerKmsMock(mock);
        });
      });
    });
    return mockResponse;
  }

  protected reelPosition(
    reelType: KumuReelType,
    reelIndex: number,
    symbolIndex: number,
    symbolId?: string,
  ): KumuSymbolPosition {
    return {
      reelType,
      reelIndex,
      symbolIndex,
      symbolId,
    };
  }

  protected payout(rawPay: number, multiplier: number = 1) {
    return {
      multiplier,
      rawPay,
      amount: rawPay * multiplier,
      groupCount: 1,
    };
  }
  protected waysWin(
    symbol: string,
    positions: KumuSymbolPosition[],
    rawPay: number,
    multiplier: number = 1,
  ): KmsRawWinData {
    return {
      type: 'ways',
      symbol,
      positions,
      ofAKind: positions.length,
      ways: 1,
      payout: this.payout(rawPay, multiplier),
    };
  }

  protected lineWin(
    symbol: string,
    lineIndex: number,
    positions: KumuSymbolPosition[],
    rawPay: number,
    multiplier: number = 1,
  ): KmsRawWinData {
    return {
      type: 'lines',
      direction: KumuWinDirection.LEFT_TO_RIGHT,
      symbol,
      lineIndex,
      positions,
      ofAKind: positions.length,
      payout: this.payout(rawPay, multiplier),
    };
  }

  protected freespinWin(
    bonusGameId: string,
    bonusGameName: string,
    freeSpinsAwarded: number,
  ): KmsRawWinData {
    return {
      type: 'scatter',
      bonusGameId,
      bonusGameName,
      freeSpinsAwarded,
    };
  }

  protected packLuckWin(
    name: string,
    size: string,
    cardsCount: number,
  ): KmsRawWinData {
    return {
      type: 'packLuck',
      name,
      size,
      cardsCount,
    };
  }

  protected removeData(
    symbol: string,
    position: KumuSymbolPosition,
  ): KmsRawRemoveData {
    return {
      symbol,
      position,
    };
  }

  protected transformData(
    symbolFrom: string,
    symbolTo: string,
    position: KumuSymbolPosition,
    feature?: string,
  ): KmsRawTransformData {
    return {
      symbolFrom,
      symbolTo,
      position,
      feature: feature,
    };
  }

  protected cardWin(
    cardId: string,
    position?: KumuSymbolPosition,
  ): KmsRawWinData {
    const cardResult = this.packLuckProperties[cardId];
    return {
      type: 'cardWin',
      cardId,
      cardRarity: cardResult.rarity,
      result: cardResult,
      positions: position !== undefined ? [position] : undefined,
    };
  }

  protected moneyBelt(
    symbols: string[],
    stopIndex: number = 0,
  ): KmsRawReelData {
    return {
      reelType: KumuReelType.BoosterBeltReel,
      reelIndex: 0,
      reelSet: 'default',
      stopIndex,
      symbols,
    };
  }

  /**
   * `symbols` is the visible top-to-bottom window. Decelerate reverses this
   * array and splices `windowSize + windowBleed` times to land it.
   * `stopIndex` is unused while KMS builds empty strips.
   */
  protected standardReels(
    reels: StandardReelSymbols[],
    stopIndex: number = 0,
  ): KmsRawReelData[] {
    return reels.map((symbols, reelIndex) => ({
      reelType: KumuReelType.StandardReel,
      reelIndex,
      reelSet: 'default',
      stopIndex: stopIndex + reelIndex,
      symbols,
    }));
  }

  protected getReel(
    spin: IKmsFixtureSpin,
    reelType: KumuReelType,
    reelIndex: number,
  ): KmsRawReelData | undefined {
    return spin.reels.find(
      (reel) => reel.reelType === reelType && reel.reelIndex === reelIndex,
    );
  }

  protected getSymbolAtPosition(
    spin: IKmsFixtureSpin,
    position: KumuSymbolPosition,
  ): string | undefined {
    const reel = this.getReel(
      spin,
      position.reelType as KumuReelType,
      position.reelIndex,
    );
    return reel?.symbols[position.symbolIndex];
  }

  /**
   * Builds one spin: 13-cell belt + 6x6 sea. `seaSymbols` entries are visible
   * top-to-bottom windows consumed by decelerate, not full reel strips.
   */
  protected spin(
    type: KmsRawSpinType,
    beltSymbols: string[],
    seaSymbols: StandardReelSymbols[],
    overrides: Partial<IKmsFixtureSpin> = {},
  ): IKmsFixtureSpin {
    return {
      type: type,
      reels: [this.moneyBelt(beltSymbols), ...this.standardReels(seaSymbols)],
      wins: [],
      removes: [],
      transforms: [],
      freeSpins: {
        total: 0,
        played: 0,
        awarded: 0,
        remaining: 0,
      },
      ...overrides,
    };
  }

  protected getWinningPositions(spin: IKmsFixtureSpin): KumuSymbolPosition[] {
    return (spin.wins ?? [])
      .filter((win) => win.positions !== undefined)
      .flatMap((win) => win.positions ?? []);
  }

  protected getFeatureRemovePositions(
    spin: IKmsFixtureSpin,
  ): KumuSymbolPosition[] {
    return (spin.removes ?? []).flatMap((remove) => remove.position);
  }

  protected getRemovedSymbolIndices(
    reel: KmsRawReelData,
    positions: KumuSymbolPosition[],
  ): number[] {
    return positions
      .filter(
        (position) =>
          position.reelType === reel.reelType &&
          position.reelIndex === reel.reelIndex,
      )
      .map((position) => position.symbolIndex)
      .filter(
        (symbolIndex) => symbolIndex >= 0 && symbolIndex < reel.symbols.length,
      )
      .sort((left, right) => left - right);
  }

  protected cascadeSymbolsAfterRemoves(
    symbols: string[],
    removedIndices: number[],
    incomingSymbols: string[],
    transforms?: KmsRawTransformData[],
  ): string[] {
    const removed = new Set(removedIndices);
    const remainingSymbols = symbols.filter((_, index) => !removed.has(index));
    transforms.forEach((transform) => {
      remainingSymbols[transform.position.symbolIndex] = transform.symbolTo;
    });

    const incomingCount = symbols.length - remainingSymbols.length;

    return [...incomingSymbols.slice(0, incomingCount), ...remainingSymbols];
  }

  protected cascadeSpinAfterWin(
    previousSpin: IKmsFixtureSpin,
    incomingSymbolsByReel: Partial<Record<KumuReelType, string[][]>> = {},
    overrides: Partial<IKmsFixtureSpin> = {},
  ): IKmsFixtureSpin {
    const removedPositions = [
      ...this.getWinningPositions(previousSpin),
      ...this.getFeatureRemovePositions(previousSpin),
    ];
    const cascadeReels = previousSpin.reels.map((reel) => {
      const removedIndices = this.getRemovedSymbolIndices(
        reel,
        removedPositions,
      );
      const incomingSymbols =
        incomingSymbolsByReel[reel.reelType]?.[reel.reelIndex];

      const transformedPositions = previousSpin.transforms.filter(
        (transform) => {
          return (
            transform.position.reelType === reel.reelType &&
            transform.position.reelIndex === reel.reelIndex
          );
        },
      );
      const symbolAfterRemoves = this.cascadeSymbolsAfterRemoves(
        reel.symbols,
        removedIndices,
        incomingSymbols,
        transformedPositions,
      );

      return {
        ...reel,
        symbols: symbolAfterRemoves,
      };
    });

    return {
      type: 'cascade',
      reels: cascadeReels,
      wins: [],
      removes: [],
      transforms: [],
      freeSpins: previousSpin.freeSpins,
      ...overrides,
    };
  }

  protected wager(
    spins: IKmsFixtureSpin[],
    totalWin: number = spins.reduce(
      (sum, current) =>
        sum +
        (current.wins ?? []).reduce(
          (spinSum, win) => spinSum + (win.payout?.amount ?? 0),
          0,
        ),
      0,
    ),
  ): IKmsFixtureWagerResponse {
    return {
      wager: {
        financial: {
          totalBet: 1,
          totalWin,
          balance: {
            start: 500000,
            end: 500000 - 100 + totalWin,
          },
        },
        spin: spins,
        spinIndex: 0,
      },
    };
  }

  protected cloneReel(reel: KmsRawReelData): KmsRawReelData {
    return {
      reelType: reel.reelType,
      reelIndex: reel.reelIndex,
      reelSet: reel.reelSet,
      stopIndex: reel.stopIndex,
      symbols: [...reel.symbols],
    };
  }

  protected cloneSpin(spin: IKmsFixtureSpin): IKmsFixtureSpin {
    return {
      type: spin.type,
      reels: spin.reels.map(this.cloneReel),
      wins: spin.wins?.map((win) => ({
        ...win,
        positions: win.positions?.map((position) => ({ ...position })),
      })),
      removes: spin.removes ?? [],
      transforms: spin.transforms ?? [],
      freeSpins: spin.freeSpins ? { ...spin.freeSpins } : undefined,
    };
  }

  protected createRawWagerResponse(
    message: string,
    response: IKmsFixtureWagerResponse,
  ): KmsRawResponseData {
    return {
      kind: 'wager',
      status: 'ok',
      message,
      action: KumuAction.wager,
      wager: {
        financial: { ...response.wager.financial },
        spin: response.wager.spin.map(this.cloneSpin.bind(this)),
        spinIndex: response.wager.spinIndex ?? 0,
      },
    };
  }

  protected assertKnownSymbols(symbols: string[], context: string): void {
    const unknownSymbols = symbols.filter(
      (symbol) => !this.knownDustinSymbolIds.has(symbol as KumuSymbolId),
    );
    if (unknownSymbols.length > 0) {
      throw new Error(
        `[KMS] ${context} contains unknown symbols: ${unknownSymbols.join(', ')}`,
      );
    }
  }

  protected assertPositionMatchesSymbol(
    spin: IKmsFixtureSpin,
    positionContext: string,
    position: KumuSymbolPosition,
    previousSpinTransform?: KmsRawTransformData[],
  ): void {
    if (position.symbolId === undefined) {
      return;
    }

    const actualSymbol = this.getSymbolAtPosition(spin, position);
    let transformedSymbol;
    if (spin.transforms) {
      const previousTransform = previousSpinTransform.filter((transform) => {
        return (
          position.reelType === transform.position.reelType &&
          position.reelIndex == transform.position.reelIndex &&
          position.symbolIndex === transform.position.symbolIndex
        );
      });

      if (previousTransform.length !== 0) {
        transformedSymbol = previousTransform[0].symbolTo;
      }
    }
    if (
      actualSymbol !== position.symbolId &&
      transformedSymbol !== position.symbolId
    ) {
      throw new Error(
        `[KMS] ${positionContext} expected ${position.symbolId} at ${position.reelType}[${position.reelIndex}] index ${position.symbolIndex}, got ${actualSymbol ?? 'undefined'} ${transformedSymbol ? 'transformed To' + transformedSymbol : ''}`,
      );
    }
  }

  protected validateFixture(definition: IKmsFixtureMockDefinition): void {
    definition.response.wager.spin.forEach((spin, spinIndex) => {
      const boosterBeltReels = spin.reels.filter(
        (reel) => reel.reelType === KumuReelType.BoosterBeltReel,
      );
      if (boosterBeltReels.length !== 1) {
        throw new Error(
          `[KMS] ${definition.id}: spin ${spinIndex}, must define exactly one MoneyBelt reel.`,
        );
      }

      const moneyBelt = boosterBeltReels[0];
      if (moneyBelt.symbols.length !== this.moneyBeltSymbolCount) {
        throw new Error(
          `[KMS] ${definition.id}: spin ${spinIndex}, MoneyBelt must define ${this.moneyBeltSymbolCount} symbols, got ${moneyBelt.symbols.length}.`,
        );
      }
      this.assertKnownSymbols(
        moneyBelt.symbols,
        `${definition.id} spin ${spinIndex}, MoneyBelt`,
      );

      const standardReels = spin.reels
        .filter((reel) => reel.reelType === KumuReelType.StandardReel)
        .sort((a, b) => a.reelIndex - b.reelIndex);
      if (standardReels.length !== this.standardReelCount) {
        throw new Error(
          `[KMS] ${definition.id}: spin ${spinIndex}, must define ${this.standardReelCount} Standard reels.`,
        );
      }

      standardReels.forEach((reel, expectedIndex) => {
        if (reel.reelIndex !== expectedIndex) {
          throw new Error(
            `[KMS] ${definition.id}: spin ${spinIndex}, Standard reel order is missing index ${expectedIndex}.`,
          );
        }
        if (reel.symbols.length !== this.standardReelSymbolCount) {
          throw new Error(
            `[KMS] ${definition.id}: spin ${spinIndex}, Standard reel ${reel.reelIndex} must define ${this.standardReelSymbolCount} symbols, got ${reel.symbols.length}.`,
          );
        }
        this.assertKnownSymbols(
          reel.symbols,
          `${definition.id} spin ${spinIndex}, Standard reel ${reel.reelIndex}`,
        );
      });

      spin.wins?.forEach((win, winIndex) => {
        win.positions?.forEach((position, positionIndex) => {
          if (!position) {
            return;
          }
          const transformPreviousSpin: KmsRawTransformData[] =
            definition.response.wager.spin[spinIndex - 1]?.transforms ?? [];

          this.assertPositionMatchesSymbol(
            spin,
            `${definition.id}: spin ${spinIndex}, win ${winIndex}, position ${positionIndex}`,
            position,
            transformPreviousSpin,
          );
        });
      });
    });
  }

  protected createMock(
    definition: IKmsFixtureMockDefinition,
  ): IKmsMockResponse {
    if (
      ['id', 'label', 'tags', 'actions', 'raw'].every((keyName: string) => {
        return keyName in definition;
      })
    ) {
      //'definition is already IKmsMockResponse because exported from the tool'
      return definition as unknown as IKmsMockResponse;
    }
    if (definition.response === undefined && definition.fixture !== undefined) {
      definition.response = this.createMockResponse(definition.fixture);
    }
    this.validateFixture(definition);
    return {
      id: definition.id,
      label: definition.label,
      tags: definition.tags,
      actions: definition.actions,
      raw: this.createRawWagerResponse(definition.message, definition.response),
    };
  }

  protected createMockResponse(
    fixtures: FixtureMock[],
  ): IKmsFixtureWagerResponse {
    const spins: IKmsFixtureSpin[] = [];
    let previousSpin: IKmsFixtureSpin;

    fixtures.forEach((fixture) => {
      const rawWins: KmsRawWinData[] = [];
      const rawRemoves: KmsRawRemoveData[] = [];
      const rawTransforms: KmsRawTransformData[] = [];
      const rawFreeSpins: KmsRawFreeSpinsData = fixture.freeSpins
        ? fixture.freeSpins
        : { total: 0, played: 0, awarded: 0, remaining: 0 };
      if (fixture.wins.length !== 0) {
        fixture.wins.forEach((fixtureWin: WinFixtureMock) => {
          switch (fixtureWin.type) {
            case 'cluster':
            case 'ways': {
              const wayfixture = fixtureWin as WayWinFixtureMock;
              rawWins.push(
                this.waysWin(
                  wayfixture.id,
                  wayfixture.positions.map(
                    (position: WinPositionFixtureMock) => {
                      return this.reelPosition(
                        position.type,
                        position.reel,
                        position.pos,
                        position.symbolId ?? wayfixture.id,
                      );
                    },
                  ),

                  wayfixture.winValue,
                ),
              );
              break;
            }
            case 'lines': {
              const linefixture = fixtureWin as LineWinFixtureMock;
              rawWins.push(
                this.lineWin(
                  linefixture.id,
                  linefixture.lineIndex,
                  linefixture.positions.map(
                    (position: WinPositionFixtureMock) => {
                      return this.reelPosition(
                        position.type,
                        position.reel,
                        position.pos,
                        position.symbolId ?? linefixture.id,
                      );
                    },
                  ),

                  linefixture.winValue,
                ),
              );
              break;
            }
            case 'scatter': {
              const fsfixture = fixtureWin as FreeSpinWinFixtureMock;
              rawWins.push(
                this.freespinWin(
                  fsfixture.bonusGameId,
                  fsfixture.bonusGameName,
                  fsfixture.freeSpinsAwarded,
                ),
              );
              break;
            }
            case 'packLuck': {
              const plfixture = fixtureWin as PackLuckWinFixtureMock;
              rawWins.push(
                this.packLuckWin(
                  plfixture.name,
                  plfixture.size,
                  plfixture.cardsCount,
                ),
              );
              break;
            }
            case 'cardWin': {
              const cardfixture = fixtureWin as CardWinFixtureMock;
              if (cardfixture.position) {
                rawWins.push(
                  this.cardWin(
                    cardfixture.cardId,
                    this.reelPosition(
                      cardfixture.position.type,
                      cardfixture.position.reel,
                      cardfixture.position.pos,
                      cardfixture.position.symbolId,
                    ),
                  ),
                );
              } else {
                rawWins.push(this.cardWin(cardfixture.cardId));
              }
              break;
            }
          }
        });
      }
      if (fixture.removes?.length !== 0) {
        fixture.removes.forEach((fixtureRemove: RemoveFixtureMock) => {
          rawRemoves.push(
            this.removeData(
              fixtureRemove.id,
              this.reelPosition(
                fixtureRemove.position.type,
                fixtureRemove.position.reel,
                fixtureRemove.position.pos,
                fixtureRemove.position.symbolId,
              ),
            ),
          );
        });
      }
      if (fixture.transforms?.length !== 0) {
        fixture.transforms.forEach((fixtureTransform: TransformFixtureMock) => {
          rawTransforms.push(
            this.transformData(
              fixtureTransform.from,
              fixtureTransform.to,
              this.reelPosition(
                fixtureTransform.position.type,
                fixtureTransform.position.reel,
                fixtureTransform.position.pos,
                fixtureTransform.position.symbolId,
              ),
              fixtureTransform.feature,
            ),
          );
        });
      }

      const overrides = {
        wins: rawWins,
        removes: rawRemoves,
        transforms: rawTransforms,
        freeSpins: rawFreeSpins,
      };

      if (fixture.type === 'spin' || fixture.type === 'freeSpin') {
        previousSpin = this.spin(
          fixture.type,
          fixture.belt,
          fixture.reels,
          overrides,
        );
        spins.push(previousSpin);
      } else if (fixture.type === 'cascade') {
        previousSpin = this.cascadeSpinAfterWin(
          previousSpin,
          {
            [KumuReelType.BoosterBeltReel]: [fixture.belt],
            [KumuReelType.StandardReel]: fixture.reels,
          },
          overrides,
        );
        spins.push(previousSpin);
      }
    });

    return this.wager(spins);
  }

  public createLibrary(
    mocksReponse: IKmsFixtureMockDefinition[],
    version: number,
    gameId: string,
  ): IKmsMockLibrary {
    const mocks: IKmsMockResponse[] = [];
    mocksReponse.forEach((mock: IKmsFixtureMockDefinition) => {
      this.createMock(mock);
    });
    return {
      version: version,
      gameId: gameId,
      provider: 'kumu',
      mocks: mocks,
    };
  }
}
