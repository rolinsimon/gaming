import { ChompAnimationAdapter } from '@game/components/chomp-animation-adapter';
import { ChompWinCeremony } from '@game/components/chomp-win-ceremony';
import { payChompWin } from '@game/states/helpers/pay-chomp-win';
import {
  KumuActivationStationData,
  KumuAnimAdapterMultipliersData,
} from '@kumu/components/animation-adapter/animation-adapter-interfaces';
import { DefaultAnimationAdapter } from '@kumu/components/animation-adapter/default-animation-adapter';
import { ReelsComponent } from '@kumu/components/reels/reels-component';
import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuSymbolBehaviour } from '@kumu/components/reels/symbol/symbol-props';
import { BaseWinCeremony } from '@kumu/components/win-ceremony/base/base-win-ceremony';
import { registry } from '@kumu/registry/registry';
import { KumuSpin } from '@kumu/services/comms/data/kumu-spin';
import { KumuLinesWin } from '@kumu/services/comms/data/wins/kumu-lines-win';
import {
  KumuActivationData,
  KumuApplyMultiplierData,
  KumuCollectMeterData,
  KumuGlobalMultiplierData,
} from '@kumu/services/comms/schema/response/kumu-wager-feature-schema';
import {
  KumuMultiplierSymbolPosition,
  KumuRemoveData,
  KumuSymbolPosition,
} from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { Financial } from '@kumu/services/game-settings/financial';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { IShowWinsStateProps } from '@kumu/services/services-interfaces';
import { State } from '@kumu/services/state/state';
import { promiseChain } from '@kumu/utils';

interface IChompDrop {
  lineWins: KumuLinesWin[];
  trail: KumuGlobalMultiplierData;
  activations: KumuActivationData[];
  highlightCells: KumuMultiplierSymbolPosition[];
  chompCells: KumuMultiplierSymbolPosition[];
  stations: KumuActivationStationData[];
  removedSymbols: string[];
  collectMeter?: KumuCollectMeterData;
  lineTotal: number;
  paidTotal: number;
  applyMultiplier: KumuApplyMultiplierData;
}

export class ChompShowWaysWinsState extends State<IShowWinsStateProps> {
  protected financial: Financial;
  protected winCeremony: ChompWinCeremony;

  constructor(props: IShowWinsStateProps) {
    super(props);
    this.financial = registry.getService(GameSettingsService).getFinancial();
    this.animationAdapter = registry.getComponent(
      DefaultAnimationAdapter,
    ) as ChompAnimationAdapter;
    this.winCeremony = registry.getComponent(
      BaseWinCeremony,
    ) as ChompWinCeremony;
  }

  public async onEnter(): Promise<void> {
    const drop = this.readDrop();

    await this.showIndividualWinLine(drop);
    await this.collectMeter(drop);
    await this.closeMouthAndEatStation(drop);

    this.banRemovedRoyals(drop);
    this.complete();
  }

  protected readDrop(): IChompDrop {
    const spin = this.getCurrentWagerResponse().getCurrentSpin();
    const lineWins = spin.wins.filter(
      (win): win is KumuLinesWin =>
        win instanceof KumuLinesWin && win.positions !== undefined,
    );
    const trail = spin.features?.globalMultiplier ?? {
      previous: 1,
      delta: 0,
      current: 1,
    };
    const activations = spin.features?.activations ?? [];
    const stations = this.readStations(activations, spin.removes);
    const lineTotal = lineWins.reduce(
      (sum, win) => sum + (win.payout.rawPay ?? 0),
      0,
    );
    const paidTotal = __KMS__
      ? lineTotal * trail.previous
      : lineWins.reduce((sum, win) => sum + (win.payout.amount ?? 0), 0);
    const highlightCells = uniqueCells(
      lineWins.flatMap((win) =>
        win.positions.map((position) => ({
          position,
          symbolId: win.symbol,
          multiplier: win.payout.multiplier,
        })),
      ),
    );
    const chompCells = this.readChompCells(spin, highlightCells);

    return {
      lineWins,
      trail,
      activations,
      highlightCells,
      chompCells,
      stations,
      removedSymbols: spin.features?.removedSymbols ?? [],
      collectMeter: spin.features?.collectMeter,
      lineTotal,
      paidTotal: Number(paidTotal.toFixed(2)),
      applyMultiplier: spin.features?.applyMultiplier ?? undefined,
    };
  }

  protected readStations(
    activations: KumuActivationData[],
    removeData: KumuRemoveData[],
  ): KumuActivationStationData[] {
    const reels = registry.getComponent(ReelsComponent);
    const blackHoleCollectsBelt = activations.some(
      (activation) => activation.symbol === 'BH',
    );
    // const positions = uniquePositions([
    //   ...(this.properties.bonusSymbolPositions ?? []),
    //   ...activations.map((activation) => activation.position),
    //   ...(blackHoleCollectsBelt ? boosterBeltWindowPositions() : []),
    // ]);
    let positions = activations.map((activation) => activation.position);
    if (positions.length !== 1) {
      positions = [
        ...activations
          .filter((activation) => activation.symbol === 'BH')
          .map((activation) => activation.position),
      ];
    }

    return positions.map((asPos) => {
      const symbolId = reels
        .getReel(asPos.reelType, asPos.reelIndex)
        .getSymbol(asPos.symbolIndex)
        .getId();
      const isWin =
        (blackHoleCollectsBelt &&
          asPos.reelType === KumuReelType.BoosterBeltReel) ||
        activations.some(
          (activation) =>
            activation.position.reelType === asPos.reelType &&
            activation.position.reelIndex === asPos.reelIndex &&
            activation.position.symbolIndex === asPos.symbolIndex,
        );

      const positionsRemoved = removeData?.map((remove) => remove.position);
      if (
        positionsRemoved.filter((pos) => {
          return (
            pos.symbolIndex === 2 &&
            pos.reelType === KumuReelType.BoosterBeltReel
          );
        }).length === 0
      ) {
        positionsRemoved.push(asPos);
      }

      return {
        symbolId,
        multiplier: 1,
        isWin,
        isRemove: false,
        position: asPos,
        removeSymbols: positionsRemoved,
      };
    });
  }

  protected readChompCells(
    spin: KumuSpin,
    highlightCells: KumuMultiplierSymbolPosition[],
  ): KumuMultiplierSymbolPosition[] {
    // let cells: KumuMultiplierSymbolPosition[];
    // if (spin.cascade?.clearMode === 'allVisible') {
    //   cells = uniqueCells(
    //     [0, 1, 2].flatMap((reelIndex) =>
    //       [0, 1, 2].map((symbolIndex) => ({
    //         position: {
    //           reelType: KumuReelType.StandardReel,
    //           reelIndex,
    //           symbolIndex,
    //         },
    //         symbolId: '',
    //         multiplier: 1,
    //       })),
    //     ),
    //   );
    // } else if (spin.cascade?.positions?.length > 0) {
    //   cells = uniqueCells(
    //     spin.cascade.positions.map((position) => ({
    //       position,
    //       symbolId: position.symbolId ?? '',
    //       multiplier: 1,
    //     })),
    //   );
    // } else {
    const cells = highlightCells;
    // }
    return cells.filter(
      (cell) => !isMainArrayFreeSpinSymbol(spin, cell.position),
    );
  }

  protected async showIndividualWinLine(drop: IChompDrop): Promise<void> {
    const winSequenceFuncs: (() => Promise<void>)[] = [];
    drop.lineWins.forEach((line) => {
      winSequenceFuncs.push(() => this.showWinLine(line, drop));
    });
    await promiseChain(winSequenceFuncs);
  }

  protected async showWinLine(
    win: KumuLinesWin,
    drop: IChompDrop,
  ): Promise<void> {
    payChompWin(
      this.getCurrentWagerResponse(),
      win.payout.amount,
      0.5,
      0.2,
      true,
      true,
    );

    await Promise.all(
      win.positions.map((position) => {
        return this.animationAdapter.symbolExecuteBehaviour(
          {
            position,
            symbolId: position.symbolId,
            multiplier: win.payout.multiplier,
          },
          KumuSymbolBehaviour.HIGHLIGHT,
        );
      }),
    );

    // const highlights = win.positions.map((position) => {
    //   return {
    //     position,
    //     symbolId: position.symbolId,
    //     multiplier: win.payout.multiplier,
    //   };
    // });
    // await this.animationAdapter.showHighlights(highlights);

    await this.playTrailMultiplier(drop);
  }

  protected async collectMeter(drop: IChompDrop): Promise<void> {
    if (!drop.collectMeter) {
      return;
    }
    if (drop.collectMeter.position) {
      await Promise.all(
        drop.collectMeter.position.map((position) => {
          return this.animationAdapter.symbolExecuteBehaviour(
            {
              position,
              symbolId: position.symbolId,
              multiplier: 1,
            },
            KumuSymbolBehaviour.HIGHLIGHT,
          );
        }),
      );

      const highlights = drop.collectMeter.position.map((position) => {
        return {
          position,
          symbolId: position.symbolId,
          multiplier: 1,
        };
      });
      await this.animationAdapter.showHighlights(highlights);
    }
    await this.animationAdapter.sceneShowFreeSpinsTrail(drop.collectMeter);
  }

  /** @returns the multiplied drop value, or undefined with no multiplier step */
  protected async playTrailMultiplier(
    drop: IChompDrop,
  ): Promise<number | undefined> {
    if (__KMS__) {
      if (drop.trail.current <= 1) {
        return undefined;
      }
      await this.animationAdapter.sceneApplyMultipliers(
        this.trailPayload(drop),
      );
      return drop.paidTotal;
    }
    if (drop.applyMultiplier === undefined) {
      return undefined;
    }
    await this.animationAdapter.sceneApplyMultipliers({
      trail: drop.trail,
      baseWin: drop.applyMultiplier.totalWin,
      totalWin: drop.applyMultiplier.totalWinSum,
      multipliers: [{ multiplier: drop.applyMultiplier.multiplier }],
      activationStations: drop.stations,
    });
    return drop.applyMultiplier.totalWinSum;
  }

  protected async closeMouthAndEatStation(drop: IChompDrop): Promise<void> {
    if (drop.stations.length === 0) {
      return;
    }
    await this.animationAdapter.animateActivationStations({
      activationStations: drop.stations,
      multiplier: drop.trail.current,
    });
  }

  protected async advanceHeaddress(drop: IChompDrop): Promise<void> {
    if (drop.trail.delta === 0) {
      return;
    }
    await this.animationAdapter.sceneShowMultipliers(this.trailPayload(drop));
  }

  protected banRemovedRoyals(drop: IChompDrop): void {
    if (drop.removedSymbols.length === 0) {
      return;
    }
    registry
      .getComponent(ReelsComponent)
      .getReelsArray()
      .forEach((reel) => {
        reel.getReelStrip().disallow(...drop.removedSymbols);
      });
  }

  protected trailPayload(drop: IChompDrop): KumuAnimAdapterMultipliersData {
    return {
      trail: drop.trail,
      baseWin: drop.lineTotal,
      totalWin: drop.paidTotal,
      multipliers: [],
      activationStations: drop.stations,
    };
  }
}

/** One cell once — two tweens on the same symbol hang the first promise. */
function uniqueCells(
  cells: KumuMultiplierSymbolPosition[],
): KumuMultiplierSymbolPosition[] {
  const seen = new Set<string>();
  return cells.filter((cell) => {
    const key = cellKey(cell.position);
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

function cellKey(position: KumuSymbolPosition): string {
  return `${position.reelType}:${position.reelIndex}:${position.symbolIndex}`;
}

// function uniquePositions(
//   positions: KumuSymbolPosition[],
// ): KumuSymbolPosition[] {
//   const seen = new Set<string>();
//   return positions.filter((position) => {
//     const key = cellKey(position);
//     if (seen.has(key)) {
//       return false;
//     }
//     seen.add(key);
//     return true;
//   });
// }

function isMainArrayFreeSpinSymbol(
  spin: KumuSpin,
  position: KumuSymbolPosition,
): boolean {
  if (position.reelType !== KumuReelType.StandardReel) {
    return false;
  }
  const reel = spin.reels.find(
    (entry) =>
      entry.reelType === KumuReelType.StandardReel &&
      entry.reelIndex === position.reelIndex,
  );
  return reel?.symbols?.[position.symbolIndex] === 'S';
}

// function boosterBeltWindowPositions(): KumuSymbolPosition[] {
//   return [0, 1, 2, -1, -2].map((symbolIndex) => ({
//     reelType: KumuReelType.BoosterBeltReel,
//     reelIndex: 0,
//     symbolIndex,
//   }));
// }
