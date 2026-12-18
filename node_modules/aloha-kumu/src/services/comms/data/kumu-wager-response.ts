import { ClassType } from '@kumu/global/types/class-type';
import { registry } from '@kumu/registry/registry';
import { KumuBuyBonus } from '@kumu/services/comms/data/kumu-buy-bonus';
import { KumuCascade } from '@kumu/services/comms/data/kumu-cascade';
import { KumuFreeSpin } from '@kumu/services/comms/data/kumu-free-spin';
import { KumuReSpin } from '@kumu/services/comms/data/kumu-re-spin';
import { KumuSpin } from '@kumu/services/comms/data/kumu-spin';
import { KumuFreeSpinWin } from '@kumu/services/comms/data/wins/kumu-free-spin-win';
import { KumuMaxWin } from '@kumu/services/comms/data/wins/kumu-max-win';
import { KumuFinancialData } from '@kumu/services/comms/schema/response/kumu-financial-data';
import { KumuGambleData } from '@kumu/services/comms/schema/response/kumu-wager-feature-schema';
import {
  KumuScatterWinData,
  KumuWagerResponseDataSchema,
  KumuWinData,
} from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';

export type KumuSpinType =
  KumuSpin | KumuFreeSpin | KumuReSpin | KumuCascade | KumuBuyBonus;

export class KumuWagerResponse implements KumuWagerResponseDataSchema {
  public status: string;
  public message: string;
  public gamble?: KumuGambleData;
  public wager: {
    financial: KumuFinancialData;
    spin: KumuSpinType[];
    spinIndex: number;
  };

  constructor() {
    this.wager = {
      financial: {
        totalBet: 0,
        totalWin: 0,
        balance: {
          start: 0,
          end: 0,
        },
      },
      spin: [],
      spinIndex: 0,
    };
  }

  public hasMoreSpins(): boolean {
    return this.wager.spin.length - 1 > this.wager.spinIndex;
  }

  public hasMoreCascades(): boolean {
    const remSpins = this.wager.spin.slice(this.wager.spinIndex + 1);
    const nextNonCascadeIndex = remSpins.findIndex(
      (spin) => !(spin instanceof KumuCascade),
    );
    const cascades = remSpins.slice(0, nextNonCascadeIndex);
    return cascades.length > 0;
  }

  public getNextSpin(updateIndex: boolean = true): KumuSpinType {
    const nextSpin = this.wager.spin[this.wager.spinIndex + 1];
    if (updateIndex) {
      this.wager.spinIndex++;
    }
    return nextSpin;
  }

  public getCurrentSpin(): KumuSpinType {
    return this.wager.spin[this.wager.spinIndex];
  }

  public getPreviousSpin(): KumuSpinType {
    if (this.wager.spinIndex === 0) {
      return this.wager.spin[this.wager.spinIndex];
    }
    return this.wager.spin[this.wager.spinIndex - 1];
  }

  public getLastSpin(): KumuSpinType {
    return this.wager.spin[this.wager.spin.length - 1];
  }

  public getLastSpinOfType(typeSpin: ClassType<KumuSpinType>): KumuSpinType {
    const filterSpins = this.wager.spin.filter((spin) => {
      return spin instanceof typeSpin;
    });
    return filterSpins[filterSpins.length - 1];
  }

  public getCurrentFeatureId(
    WinClass: ClassType<KumuScatterWinData> = KumuFreeSpinWin,
  ): string {
    // natural fs win
    const currentFSWin = this.getCurrentSpin()?.getWinsOfType(WinClass)[0];
    if (currentFSWin) {
      return currentFSWin.bonusGameId;
    }
    // bonus buy fs win
    const prevFSWin = this.getPreviousWinOfType(WinClass);
    if (prevFSWin) {
      return prevFSWin.bonusGameId;
    }
    return null;
  }

  public getCurrentFeatureName(
    WinClass: ClassType<KumuScatterWinData> = KumuFreeSpinWin,
  ): string {
    const currentFSWin = this.getCurrentSpin()?.getWinsOfType(WinClass)[0];
    if (currentFSWin) {
      return currentFSWin.bonusGameName;
    }
    const prevFSWin = this.getPreviousWinOfType(WinClass);
    if (prevFSWin) {
      return prevFSWin.bonusGameName;
    }
    return null;
  }

  public getPreviousWinOfType<T extends KumuWinData>(
    WinClass: ClassType<T>,
  ): T {
    for (let i = this.wager.spinIndex - 1; i >= 0; i--) {
      const spin = this.wager.spin[i];
      const win = spin.getWinsOfType(WinClass)[0];
      if (win) {
        return win;
      }
    }
    return null;
  }

  /** Round to 2 decimal places to avoid float noise (e.g. 1.2 + 2.7 = 3.9000000000000004). */
  // TODO: use a float-safe library instead of Math.round
  private static roundCurrency(amount: number): number {
    return Math.round(amount * 100) / 100;
  }

  /** Safe addition for currency amounts. */
  // TODO: use a float-safe library instead of Math.round
  private static safeAddCurrency(a: number, b: number): number {
    return KumuWagerResponse.roundCurrency(a + b);
  }

  public getTotalWin(): number {
    const gameSettings = registry.getService(GameSettingsService);
    return gameSettings
      .getFinancial()
      .applyCoinValueOnWinnings(this.wager.financial.totalWin);
  }

  public getCurrentWin(): number {
    const wins = this.wager.spin
      .slice(0, this.wager.spinIndex + 1)
      .map((spin) => spin.wins.flat())
      .flat();
    return wins.reduce((prev: number, curr: KumuWinData) => {
      if (curr instanceof KumuMaxWin) {
        return KumuWagerResponse.roundCurrency(curr.payout?.amount ?? 0);
      }
      const amount = curr.payout?.amount ?? 0;
      return KumuWagerResponse.safeAddCurrency(prev, amount);
    }, 0);
  }

  public isInFreeSpins(spinIndex: number = null): boolean {
    if (spinIndex < 0) {
      return false;
    }
    if (spinIndex === null) {
      spinIndex = this.wager.spinIndex;
    }
    const spin = this.wager.spin[spinIndex];
    if (spin instanceof KumuCascade || spin instanceof KumuReSpin) {
      return this.isInFreeSpins(spinIndex - 1);
    }
    return spin instanceof KumuFreeSpin;
  }

  public isFreeSpinsRound(): boolean {
    return (
      this.wager.spin.filter((spin) => {
        return spin instanceof KumuFreeSpin;
      }).length > 0
    );
  }

  /**
   * Get the current count of free spins played
   */
  public getFreeSpinsPlayed(): number {
    return this.getCurrentSpin().freeSpins.played;
  }

  /**
   * Get the amount of free spins won during this spin
   */
  public getFreeSpinsAwarded(): number {
    return this.getCurrentSpin().freeSpins.awarded;
  }

  /**
   * Extra spins on this drop: `freeSpins.awarded` during a bonus, or a
   * `freeSpins` activation effect. Quiet base awards use
   * {@link getFreeSpinsAwarded} instead.
   */
  public getFreeSpinsExtraAwarded(): number {
    const awarded = this.getCurrentSpin().freeSpins.awarded ?? 0;
    if (this.isInFreeSpins() && awarded > 0) {
      return awarded;
    }
    return (this.getCurrentSpin().features?.activations ?? [])
      .flatMap((activation) => activation.effects ?? [])
      .filter((effect) => effect.kind === 'freeSpins')
      .reduce((sum, effect) => sum + (effect.amount ?? 0), 0);
  }

  /**
   * Get the remaining amount of free spins left to play, excluding any
   * free spins awarded during this spin
   */
  public getFreeSpinsRemainingPreSpin(): number {
    if (this.getCurrentSpin() === undefined) {
      return 0;
    }
    const { remaining, awarded } = this.getCurrentSpin().freeSpins;
    return remaining - awarded;
  }

  /**
   * Get the remaining amount of free spins left to play, including any
   * free spins awarded during this spin
   */
  public getFreeSpinsRemainingPostSpin(): number {
    return this.getCurrentSpin().freeSpins.remaining;
  }

  /**
   * Get the total number of free spins won up until this point
   */
  public getFreeSpinsTotal(): number {
    return this.getLastSpin().freeSpins.total;
  }
}
