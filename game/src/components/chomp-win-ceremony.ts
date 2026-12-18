import gsap from 'gsap';
import { Container } from 'pixi.js';

import { ChompBigWinSpine } from '@game/components/chomp-big-win-spine';
import {
  chompWinCeremonyProps,
  IChompWinCeremonyProps,
} from '@game/setup/props/chomp-win-ceremony-props';
import { BaseWinCeremony } from '@kumu/components/win-ceremony/base/base-win-ceremony';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import { registry } from '@kumu/registry/registry';
import { KumuSpinType } from '@kumu/services/comms/data/kumu-wager-response';
import { Financial } from '@kumu/services/game-settings/financial';
import { LocalisationService } from '@kumu/services/localisation/localisation-service';
import { WinCeremonyEvent } from '@kumu/services/services-enums';
import { promiseDelay } from '@kumu/utils';

/** Round total before and after the drop pays. */
export interface IChompRoundWin {
  from: number;
  to: number;
}

/**
 * All win countups are 2D, on the big-win board's amount text. Normal wins
 * show the amount alone; when a countup reaches a big-win tier not yet
 * celebrated this round (this spin, in free spins), the board comes in at
 * the threshold around the running amount, which counts straight on one tier
 * segment at a time.
 */
export class ChompWinCeremony extends BaseWinCeremony<IChompWinCeremonyProps> {
  protected defaultProperties: IChompWinCeremonyProps = chompWinCeremonyProps;
  declare protected properties: IChompWinCeremonyProps;
  protected financial: Financial;
  protected localisation: LocalisationService;
  /** The amount text, with the board art when `boardActive`. */
  protected board: ChompBigWinSpine | undefined;
  protected boardActive: boolean;
  /** Set once the board intro has landed; tier art changes wait for it. */
  protected boardLanded: boolean;
  protected amountShown: boolean;
  protected countTween: gsap.core.Tween | undefined;
  protected countObj: { value: number };
  /** Board tier (props tier index minus 1) reached by the running board. */
  protected boardTierIndex: number;
  /** Highest board tier celebrated this round; -1 when none. */
  protected celebratedTierIndex: number;
  protected celebratedValue: number;
  /** Free spins reveal or respin the amount text is counting. */
  protected spin: KumuSpinType | undefined;
  /** Round win paid before `spin`. */
  protected spinWinBase: number;

  constructor(props?: DeepPartial<IChompWinCeremonyProps>) {
    super(new Container({ label: 'WinCeremony-View' }), props);
  }

  public init(): void {
    this.financial = this.gameSettings.getFinancial();
    this.localisation = registry.getService(LocalisationService);
    this.clearState();
  }

  public reset(): void {
    this.countTween?.kill();
    this.board?.destroy();
    this.clearState();
  }

  /** True while `amount` reaches a board tier not yet celebrated this round. */
  public isBigWin(amount: number): boolean {
    return this.tierIndexFor(amount) > this.celebratedTierIndex;
  }

  public hasCelebratedBigWin(): boolean {
    return this.celebratedTierIndex >= 0;
  }

  public getCelebratedValue(): number {
    return this.celebratedValue;
  }

  /**
   * Round win to subtract from the amount text. In free spins the text shows
   * only the current reveal or respin's win, so each one counts, and reaches
   * big-win tiers, from zero.
   *
   * @param roundWin - round win before the current pay
   */
  public spinBase(spin: KumuSpinType | undefined, roundWin: number): number {
    if (spin !== undefined && spin !== this.spin) {
      this.reset();
      this.spin = spin;
      this.spinWinBase = roundWin;
    }
    return this.spinWinBase;
  }

  /** Shows or hides the amount text; the board, once in, hides itself. */
  public async showWinValue(
    show: boolean = true,
    duration?: number,
  ): Promise<void> {
    this.amountShown = show;
    if (show) {
      await this.ensureBoard().showAmount(duration);
      return;
    }
    const board = this.board;
    if (!board || this.boardActive) {
      return;
    }
    await board.hideAmount(duration);
    if (this.board === board && !this.amountShown && !this.boardActive) {
      board.destroy();
      this.board = undefined;
    }
  }

  public updateWinValue(amount: number): void {
    this.countObj.value = amount;
    this.board?.setAmount(this.formatAmount(amount));
  }

  /**
   * Counts the amount text from `from` to `to` over `duration`. If that
   * reaches the next uncelebrated big-win tier, the board takes over at its
   * threshold and counts on up to `to`.
   *
   * @returns true when the board played
   */
  public async countWin(
    from: number,
    to: number,
    duration: number = this.properties.countupDuration,
    boardSegmentDuration: number = this.properties.tierSegmentDuration,
    boardFinalDelay: number = this.properties.finalDelay,
    preventCeremony: boolean = false,
  ): Promise<boolean> {
    if (to === from) {
      return;
    }
    if (!this.amountShown) {
      this.updateWinValue(from);
      void this.showWinValue(true);
    }
    const crossAt = this.nextBigWinThreshold();
    const reachesBoard = crossAt > 0 && to >= crossAt;
    if (preventCeremony === true) {
      await this.countTo(from, to, reachesBoard ? duration + 2 : duration);
      return false;
    }
    const countTo = reachesBoard ? Math.max(from, crossAt) : to;
    await this.countTo(from, countTo, duration);
    if (!reachesBoard) {
      return false;
    }
    await this.playBoard(to, countTo, boardSegmentDuration, boardFinalDelay);
    return true;
  }

  public async showIndividualWin(
    amount: number,
    duration: number = this.properties.countupDuration,
    finalDelay: number = this.properties.finalDelay,
  ): Promise<void> {
    const boardPlayed = await this.countWin(0, amount, duration);
    if (!boardPlayed) {
      await promiseDelay(finalDelay);
      await this.showWinValue(false);
    }
  }

  public async showAdditionalWin(
    amount: number,
    duration: number = this.properties.countupDuration,
    finalDelay: number = this.properties.finalDelay,
  ): Promise<void> {
    const from = this.countObj.value;
    const boardPlayed = await this.countWin(from, from + amount, duration);
    if (!boardPlayed) {
      await promiseDelay(finalDelay);
    }
  }

  /**
   * Counts up from `from` and plays the board from the threshold. Below the
   * next uncelebrated tier this is a normal countup.
   *
   * @param duration - seconds for each tier segment of the board countup
   */
  public async showCeremony(
    amount: number,
    duration: number = this.properties.tierSegmentDuration,
    finalDelay: number = this.properties.finalDelay,
    from: number = this.celebratedValue,
  ): Promise<void> {
    const boardPlayed = await this.countWin(
      Math.min(from, amount),
      amount,
      this.properties.toThresholdDuration,
      duration,
      finalDelay,
    );
    if (!boardPlayed) {
      await promiseDelay(finalDelay);
      await this.showWinValue(false);
    }
  }

  protected clearState(): void {
    this.board = undefined;
    this.boardActive = false;
    this.boardLanded = false;
    this.amountShown = false;
    this.countTween = undefined;
    this.countObj = { value: 0 };
    this.boardTierIndex = -1;
    this.celebratedTierIndex = -1;
    this.celebratedValue = 0;
    this.spin = undefined;
    this.spinWinBase = 0;
  }

  protected ensureBoard(): ChompBigWinSpine {
    if (!this.board) {
      this.board = new ChompBigWinSpine();
      this.board.setAmount(this.formatAmount(this.countObj.value));
    }
    return this.board;
  }

  protected async playBoard(
    amount: number,
    from: number,
    duration: number,
    finalDelay: number,
  ): Promise<void> {
    const board = this.ensureBoard();
    this.boardActive = true;
    this.boardTierIndex = this.celebratedTierIndex;
    this.updateWinValue(from);
    this.eventsService.router.emit(WinCeremonyEvent.onWinCeremonyStart);

    // The count runs on through the intro; tier art waits for the landing so
    // a tier-up does not cut the intro animation.
    const landed = board.intro().then(() => {
      if (this.board !== board) {
        return;
      }
      this.boardLanded = true;
      board.setTier(this.boardTierIndex);
    });
    for (const stop of this.boardStops(from, amount)) {
      await this.countTo(this.countObj.value, stop, duration);
    }
    await landed;
    await promiseDelay(finalDelay);
    await board.outro();

    if (this.board === board) {
      this.board = undefined;
    }
    this.boardActive = false;
    this.boardLanded = false;
    this.amountShown = false;
    this.eventsService.router.emit(WinCeremonyEvent.onWinCeremonyComplete);
    this.celebratedTierIndex = Math.max(
      this.celebratedTierIndex,
      this.boardTierIndex,
    );
    this.celebratedValue = amount;
  }

  protected async countTo(
    from: number,
    to: number,
    duration: number,
  ): Promise<void> {
    this.countTween?.kill();
    if (to <= from || duration <= 0) {
      this.countObj.value = Math.max(from, to);
      this.onCountUpdate();
      return;
    }
    await new Promise<void>((resolve) => {
      this.countTween = gsap.fromTo(
        this.countObj,
        { value: from },
        {
          value: to,
          duration,
          ease: 'none',
          onStart: () =>
            this.eventsService.router.emit(
              WinCeremonyEvent.onWinValueStart,
              to,
            ),
          onUpdate: () => this.onCountUpdate(),
          onComplete: () => {
            this.onCountUpdate();
            this.eventsService.router.emit(
              WinCeremonyEvent.onWinValueComplete,
              to,
            );
            resolve();
          },
          onInterrupt: () => resolve(),
        },
      );
    });
  }

  protected onCountUpdate(): void {
    const amount = this.countObj.value;
    this.board?.setAmount(this.formatAmount(amount));
    this.eventsService.router.emit(WinCeremonyEvent.onWinValueUpdate, amount);
    if (!this.boardActive) {
      return;
    }

    const reached = this.tierIndexFor(amount);
    if (reached <= this.boardTierIndex) {
      return;
    }
    const { bigWinTiers } = this.properties;
    for (let index = this.boardTierIndex + 1; index <= reached; index++) {
      const tier = bigWinTiers[index + 1];
      this.eventsService.router.emit(WinCeremonyEvent.onBigWinTierReached, {
        index,
        tier: { multiplier: tier.multiplierFrom, i18nKey: tier.i18nKey },
      });
    }
    this.boardTierIndex = reached;
    if (this.boardLanded) {
      this.board?.setTier(reached);
    }
  }

  /** Board countup targets: every tier threshold above `from`, then the win. */
  protected boardStops(from: number, amount: number): number[] {
    const totalBet = this.financial?.getTotalBet() || 0;
    const thresholds =
      totalBet > 0
        ? this.properties.bigWinTiers
            .slice(1)
            .map((tier) => tier.multiplierFrom * totalBet)
            .filter((threshold) => threshold > from && threshold < amount)
        : [];
    return [...new Set([...thresholds, amount])];
  }

  /** Threshold of the lowest board tier not yet celebrated; 0 when none. */
  protected nextBigWinThreshold(): number {
    const totalBet = this.financial?.getTotalBet() || 0;
    const tier = this.properties.bigWinTiers[this.celebratedTierIndex + 2];
    return totalBet > 0 && tier ? tier.multiplierFrom * totalBet : 0;
  }

  /** Board tier for `amount` (props tier index minus 1), or -1 below big win. */
  protected tierIndexFor(amount: number): number {
    const totalBet = this.financial?.getTotalBet() || 0;
    if (totalBet <= 0) {
      return -1;
    }
    const { bigWinTiers } = this.properties;
    for (let index = bigWinTiers.length - 1; index >= 1; index--) {
      if (amount >= bigWinTiers[index].multiplierFrom * totalBet) {
        return index - 1;
      }
    }
    return -1;
  }

  protected formatAmount(amount: number): string {
    try {
      const formatted = this.localisation.toMoney(amount);
      if (formatted) {
        return formatted;
      }
    } catch {
      // Hacksaw MoneyHelper is not always present (KMS / console).
    }
    return amount.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
}
