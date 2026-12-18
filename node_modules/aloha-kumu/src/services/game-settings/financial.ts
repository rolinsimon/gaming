import { registry } from '@kumu/registry/registry';
import { EventsService } from '@kumu/services/events/events-service';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { GameSettingsEvent } from '@kumu/services/services-enums';
import { Log } from '@kumu/utils';
import gsap from 'gsap';

export class Financial {
  /** EventsService {@link EventsService}*/
  protected events: EventsService;
  protected balance: number;
  protected balanceTween: gsap.core.Tween;
  protected win: number;
  protected winTween: gsap.core.Tween;
  protected betCurrentIndex: number;
  protected betValues: number[] = [1, 2, 5, 10];
  protected coinCurrentIndex: number;
  /** Coin value at 0.1 as server use 10X bets*/
  protected coinValues: number[] = [0.1];

  constructor(protected gameSettingsService: GameSettingsService) {
    this.balance = 0; // TODO init balance
    this.win = 0;
    this.events = registry.getService(EventsService);

    this.setBet(1);
    this.setCoin(0.1);
  }

  public setBetValues(betValues: number[]) {
    this.betValues = betValues;
  }

  public setCoinValues(coinValues: number[]): void {
    this.coinValues = coinValues;
  }

  public hasSufficientFunds(wagerAmount: number = this.getTotalBet()): boolean {
    return wagerAmount <= this.balance;
  }

  public deductTotalBetFromBalance(): Promise<void> {
    return this.updateBalance(this.balance - this.getTotalBet());
  }

  public deductFromBalance(amount: number): Promise<void> {
    return this.updateBalance(this.balance - amount);
  }

  public getTotalBet(): number {
    return (
      Math.round(
        this.coinValues[this.coinCurrentIndex] *
          this.betValues[this.betCurrentIndex] *
          100
      ) / 100
    );
  }

  public applyCoinValueOnWinnings(winAmount?: number): number {
    if (!winAmount) {
      return null;
    }
    return (
      Math.round(winAmount * this.coinValues[this.coinCurrentIndex] * 100) / 100
    );
  }

  public totalBetUpdated(): void {
    this.events.router.emit(
      GameSettingsEvent.onTotalBetUpdated,
      this.getTotalBet()
    );
  }

  public setBet(bet: number): void {
    this.betCurrentIndex = this.betValues.indexOf(bet);
    if (this.betCurrentIndex === -1) {
      Log.throw(`[Financial:setBet()] The value ${bet} doesn't exist`);
      return;
    }
    this.totalBetUpdated();
  }

  public setNextBet(): void {
    if (this.betCurrentIndex >= this.betValues.length - 1) {
      return;
    }
    this.betCurrentIndex++;
    this.totalBetUpdated();
  }

  public setPreviousBet(): void {
    if (this.betCurrentIndex <= 0) {
      return;
    }
    this.betCurrentIndex--;
    this.totalBetUpdated();
  }

  public setCoin(coin: number): void {
    this.coinCurrentIndex = this.coinValues.indexOf(coin);
    if (this.coinCurrentIndex === -1) {
      Log.throw(`[Financial:setCoin()] The value ${coin} doesn't exist`);
      return;
    }
    this.totalBetUpdated();
  }

  public setPreviousCoin(): void {
    if (this.coinCurrentIndex <= 0) {
      return;
    }
    this.coinCurrentIndex--;
    this.totalBetUpdated();
  }

  public setNextCoin(): void {
    if (this.coinCurrentIndex >= this.coinValues.length - 1) {
      return;
    }
    this.coinCurrentIndex++;
    this.totalBetUpdated();
  }

  public getBalance(): number {
    return this.balance;
  }

  /**
   * Set the balance immediately and emit and update event
   * @param balance - Balance to set
   */
  public setBalance(balance: number): void {
    this.events.router.emit(GameSettingsEvent.onBalanceUpdate, balance);
    this.balance = balance;
  }

  /**
   * Update the balance with a tween
   * @param balance - Balance to tween to
   * @param duration - Duration to tween
   * @param ease - Ease to use
   */
  public updateBalance(
    balance: number,
    duration: number = 0.3,
    ease: gsap.EaseString = 'power2.out'
  ): Promise<void> {
    return new Promise((resolve) => {
      if (this.balanceTween) this.balanceTween.kill();

      if (duration === 0) {
        this.setBalance(balance);
        resolve();
        return;
      }

      const tweenObj = { balance: this.balance };

      this.balanceTween = gsap.to(tweenObj, {
        balance,
        duration,
        ease,
        onUpdate: () => {
          this.setBalance(tweenObj.balance);
        },
        onComplete: () => {
          this.setBalance(balance);
          resolve();
        },
      });
    });
  }

  /**
   * Get the current win
   */
  public getWin(): number {
    return this.win;
  }

  /**
   * Set the win immediately and emit and update event
   * @param balance - Balance to set
   */
  public setWin(amount: number): void {
    this.events.router.emit(
      GameSettingsEvent.onWinUpdated,
      (this.win = amount)
    );
  }

  public addWin(amount: number): void {
    this.events.router.emit(
      GameSettingsEvent.onWinUpdated,
      (this.win += amount)
    );
  }

  /**
   * Update the win with a tween
   * @param amount - Win to tween to
   * @param duration - Duration to tween
   * @param ease - Ease to use
   */
  public updateWin(
    amount: number,
    duration: number = 0.3,
    ease: gsap.EaseString = 'power2.out'
  ): Promise<void> {
    return new Promise((resolve) => {
      if (this.winTween) this.winTween.kill();

      if (duration === 0) {
        this.setWin(amount);
        resolve();
        return;
      }

      const tweenObj = { amount: this.win };

      this.winTween = gsap.to(tweenObj, {
        amount,
        duration,
        ease,
        onUpdate: () => {
          this.setWin(tweenObj.amount);
        },
        onComplete: () => {
          this.setWin(amount);
          resolve();
        },
      });
    });
  }
}
