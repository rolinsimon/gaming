import {
  KumuActivationStationData,
  KumuAnimAdapterRemoveRoyalsData,
} from '@kumu/components/animation-adapter/animation-adapter-interfaces';
import { ReelsComponent } from '@kumu/components/reels/reels-component';
import { ITransformSymbolBehaviourProps } from '@kumu/components/reels/symbol/behaviours/transform-symbol-behaviour';
import { KumuSymbolBehaviour } from '@kumu/components/reels/symbol/symbol-props';
import { registry } from '@kumu/registry/registry';
import { KumuLinesWin } from '@kumu/services/comms/data/wins/kumu-lines-win';
import { KumuMultiplierWin } from '@kumu/services/comms/data/wins/kumu-multiplier-win';
import { KumuSymbolRemovalWin } from '@kumu/services/comms/data/wins/kumu-symbol-removal-win';
import { KumuWaysWin } from '@kumu/services/comms/data/wins/kumu-ways-win';
import {
  KumuMultiplierSymbolPosition,
  KumuRemoveData,
  KumuTransformData,
} from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { Financial } from '@kumu/services/game-settings/financial';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { IShowWinsStateProps } from '@kumu/services/services-interfaces';
import { State } from '@kumu/services/state/state';
import { promiseChain, promiseSet } from '@kumu/utils';

export class ShowWinsState extends State<IShowWinsStateProps> {
  protected financial: Financial;

  constructor(props: IShowWinsStateProps) {
    super(props);

    const gameSettings = registry.getService(GameSettingsService);

    this.financial = gameSettings.getFinancial();
  }

  public async onEnter(): Promise<void> {
    const reels = registry.getComponent(ReelsComponent);
    const wager = this.getCurrentWagerResponse();
    const currentSpin = wager.getCurrentSpin();

    /**
     * Ways wins
     */
    const waysWins = currentSpin.wins
      .filter(
        (win) => win instanceof KumuWaysWin || win instanceof KumuLinesWin,
      )
      .filter((win) => win.positions !== undefined);

    /**
     * Symbol removal wins
     */
    const removeWins = currentSpin.wins
      .filter((win) => win.positions !== undefined)
      .filter((win) => win instanceof KumuSymbolRemovalWin);
    const allRemovePositions: KumuMultiplierSymbolPosition[] =
      removeWins.flatMap((win) =>
        win.positions.map((position) => ({
          position,
          symbolId: win.symbol,
          multiplier: win.payout.multiplier,
        })),
      );
    /**
     * Filter out royals that are part of ways wins - only remove royals that are NOT in wins
     */
    const removePositions: KumuMultiplierSymbolPosition[] =
      allRemovePositions.filter(
        (removePos) =>
          !waysWins.some((ww) =>
            ww.positions.some(
              (winPos) =>
                winPos.reelType === removePos.position.reelType &&
                winPos.reelIndex === removePos.position.reelIndex &&
                winPos.symbolIndex === removePos.position.symbolIndex,
            ),
          ),
      );
    const removeBehaviours: (() => Promise<void>)[] = removePositions.map(
      (highlightPos: KumuMultiplierSymbolPosition) => () => {
        return this.animationAdapter.symbolExecuteBehaviour(
          highlightPos,
          KumuSymbolBehaviour.REMOVE,
        );
      },
    );
    /**
     * Only include royals in sceneRemoveData that have positions that will actually be removed
     */
    const removedSymbolIds = new Set(
      removePositions.map((pos) => pos.symbolId),
    );
    const sceneRemoveData: KumuAnimAdapterRemoveRoyalsData = {
      royals: removeWins
        .filter((remove) => removedSymbolIds.has(remove.symbol))
        .map((remove) => ({
          symbolId: remove.symbol,
          multiplier: remove.payout.multiplier,
        })),
    };

    /**
     * Bonus symbols
     */
    const activationStations: KumuActivationStationData[] =
      this.properties.bonusSymbolPositions.map((asPos) => {
        const symbolId = reels
          .getReel(asPos.reelType, asPos.reelIndex)
          .getSymbol(asPos.symbolIndex)
          .getId();

        const isWin = waysWins.some((ww) =>
          ww.positions.some(
            (position) =>
              position.reelType === asPos.reelType &&
              position.reelIndex === asPos.reelIndex &&
              position.symbolIndex === asPos.symbolIndex,
          ),
        );

        const isRemove =
          removePositions.find(
            (pos) =>
              pos.position.reelType === asPos.reelType &&
              pos.position.reelIndex === asPos.reelIndex &&
              pos.position.symbolIndex === asPos.symbolIndex,
          ) !== undefined;

        return {
          symbolId,
          multiplier: 1,
          isWin,
          isRemove,
          position: asPos,
        };
      });
    removePositions.forEach((pos) => {
      pos.activationStations = activationStations;
    });
    sceneRemoveData.activationStations = activationStations;

    /**
     * Multiplier wins
     */
    const multipliersAwarded = currentSpin.wins
      .filter((win) => win instanceof KumuMultiplierWin)
      .filter((win) => win.positions !== undefined)
      .flatMap((w) =>
        w.positions.map((position) => ({
          position,
          symbolId: w.symbol,
          multiplier: w.payout.multiplier,
        })),
      );

    const highlightSequenceFuncs: (() => Promise<unknown>)[] = [];
    const cascadeOutSequenceFuncs: (() => Promise<unknown>)[] = [];
    waysWins.forEach((ww) => {
      const baseWin = this.financial.applyCoinValueOnWinnings(ww.payout.rawPay);
      const multipliedWin = this.financial.applyCoinValueOnWinnings(
        ww.payout.amount,
      );

      const winValueSequenceFuncs: (() => Promise<void>)[] = [];
      winValueSequenceFuncs.push(() =>
        this.animationAdapter.winValueUpdate({
          amountFrom: 0,
          amountTo: baseWin,
          activationStations,
        }),
      );
      winValueSequenceFuncs.push(() => {
        this.financial.updateWin(
          Number((this.financial.getWin() + baseWin).toFixed(2)),
        );
        return this.financial.updateBalance(
          Number((this.financial.getBalance() + baseWin).toFixed(2)),
        );
      });
      if (multipliedWin > baseWin) {
        winValueSequenceFuncs.push(() =>
          promiseSet([
            () =>
              this.animationAdapter.winValueUpdate({
                amountFrom: baseWin,
                amountTo: multipliedWin,
                activationStations,
              }),
            () =>
              this.animationAdapter.sceneApplyMultipliers({
                baseWin,
                totalWin: multipliedWin,
                delay: 0,
                duration: 1,
                multipliers: [
                  {
                    multiplier: ww.payout.multiplier,
                    symbolId: ww.symbol,
                  },
                ],
                activationStations,
              }),
          ]),
        );
      }
      winValueSequenceFuncs.push(() =>
        this.animationAdapter.winValueShow({
          show: false,
          activationStations,
        }),
      );

      /**
       * Highlight win positions
       */
      const highlightPositions: KumuMultiplierSymbolPosition[] =
        ww.positions.map((position) => ({
          position,
          symbolId: ww.symbol,
          multiplier: ww.payout.multiplier,
          activationStations,
        }));

      const highlightBehaviours: (() => Promise<void>)[] =
        highlightPositions.map(
          (highlightPos: KumuMultiplierSymbolPosition) => () => {
            return this.animationAdapter.symbolExecuteBehaviour(
              highlightPos,
              KumuSymbolBehaviour.HIGHLIGHT,
            );
          },
        );

      const highlightSetFuncs: (() => Promise<unknown>)[] = [
        // show base win and any multiplier wins
        () => promiseChain(winValueSequenceFuncs),
        // highlight winning symbols
        ...highlightBehaviours,
      ];

      /**
       * Cascade out symbols
       * cascade out only positions that are not in removePositions
       */
      const cascadeOutPositions = highlightPositions.filter(
        (highlightPos) =>
          !removePositions.some(
            (removePos) =>
              removePos.position.reelType === highlightPos.position.reelType &&
              removePos.position.reelIndex ===
                highlightPos.position.reelIndex &&
              removePos.position.symbolIndex ===
                highlightPos.position.symbolIndex,
          ),
      );
      cascadeOutSequenceFuncs.push(
        ...cascadeOutPositions.map(
          (highlightPos: KumuMultiplierSymbolPosition) => () =>
            this.animationAdapter.symbolExecuteBehaviour(
              highlightPos,
              KumuSymbolBehaviour.CASCADE_OUT,
            ),
        ),
      );

      highlightSequenceFuncs.push(() => promiseSet(highlightSetFuncs));
    });

    // activation stations
    const nonHighlightSetFuncs: (() => Promise<unknown>)[] = [
      () =>
        this.animationAdapter.animateActivationStations({
          activationStations: activationStations,
        }),
    ];
    if (multipliersAwarded.length > 0) {
      nonHighlightSetFuncs.push(() =>
        this.animationAdapter.sceneShowMultipliers({
          multipliers: multipliersAwarded,
          activationStations: activationStations,
          waitForApplyMultipliers: multipliersAwarded.length > 0,
        }),
      );
    }
    // cascades
    if (cascadeOutSequenceFuncs.length > 0) {
      nonHighlightSetFuncs.push(() => promiseSet(cascadeOutSequenceFuncs));
    }
    // removes
    if (removeWins.length > 0) {
      nonHighlightSetFuncs.push(...removeBehaviours, () =>
        this.animationAdapter.sceneRemoveRoyals(sceneRemoveData),
      );
    }

    const transformsSequenceFuncs: (() => Promise<void>)[] = [];
    if (currentSpin.transforms.length !== 0) {
      currentSpin.transforms.forEach((transformData: KumuTransformData) => {
        transformsSequenceFuncs.push(() => {
          return this.animationAdapter.symbolExecuteBehaviour(
            {
              symbolId: transformData.symbolFrom,
              multiplier: 1,
              position: transformData.position,
              activationStations: [
                {
                  symbolId: transformData.symbolTo,
                },
              ],
            } as KumuMultiplierSymbolPosition,
            KumuSymbolBehaviour.TRANSFORM,
            {
              symbolTo: transformData.symbolTo,
            } as ITransformSymbolBehaviourProps,
          );
        });
      });
    }

    const removesSequenceFuncs: (() => Promise<void>)[] = [];
    if (currentSpin.removes.length !== 0) {
      currentSpin.removes.forEach((removeData: KumuRemoveData) => {
        removesSequenceFuncs.push(() =>
          this.animationAdapter.symbolExecuteBehaviour(
            {
              symbolId: removeData.symbol,
              multiplier: 1,
              position: removeData.position,
            },
            KumuSymbolBehaviour.REMOVE,
          ),
        );
      });
    }

    // Full sequence of wins
    await promiseChain([
      // highlight wins
      () => promiseChain(highlightSequenceFuncs),
      // activation stations, cascades, removes
      () => promiseSet(nonHighlightSetFuncs),
      () => promiseSet(removesSequenceFuncs),
      () => promiseSet(transformsSequenceFuncs),
    ]);

    // Disallow symbols that have been removed
    reels.getReelsArray().forEach((reel) => {
      reel.getReelStrip().disallow(...removeWins.map((rem) => rem.symbol));
    });

    this.complete();
  }
}
