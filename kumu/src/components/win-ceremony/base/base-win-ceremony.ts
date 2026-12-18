import { Component, IBaseComponentProps } from '@kumu/components/component';
import { KumuBigWinTier } from '@kumu/components/win-ceremony/base/base-win-ceremony-interfaces';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import { registry } from '@kumu/registry/registry';
import { EventsService } from '@kumu/services/events/events-service';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { CoreLayer } from '@kumu/services/layer/layer-service';
import { Container } from 'pixi.js';

abstract class AbstractWinCeremony<T extends IBaseComponentProps> extends Component<T> {
  public abstract reset(): void;
  public abstract showWinValue(show: boolean, duration: number): Promise<void>;
  public abstract showIndividualWin(
    amount: number,
    finalDelay: number
  ): Promise<void>;
  public abstract showAdditionalWin(
    amount: number,
    finalDelay: number
  ): Promise<void>;
  public abstract showCeremony(
    winAmount: number,
    finalDelay: number
  ): Promise<void>;
}

export interface IBaseWinCeremonyProps extends IBaseComponentProps {
  layerName: keyof typeof CoreLayer;
}

const defaultWinCeremonyProps: IBaseWinCeremonyProps = {
  layerName: CoreLayer.WIN_UI,
};

export class BaseWinCeremony<T extends IBaseWinCeremonyProps = IBaseComponentProps> extends AbstractWinCeremony<IBaseComponentProps> {
  /** EventsService {@link EventsService}*/
  protected declare eventsService: EventsService;
  protected defaultProperties: DeepPartial<IBaseComponentProps> = defaultWinCeremonyProps;
  protected gameSettings: GameSettingsService;

  constructor(view: Container, props?: DeepPartial<T>) {
    super(view, props);
    this.eventsService = registry.getService(EventsService);
    this.gameSettings = registry.getService(GameSettingsService);
  }

  /* eslint-disable */
  /**
   * Immediately reset back to hidden / zero conditions
   */
  public reset(): void {
    throw new Error('Method not implemented.');
  }

  /**
   * Determines if a win is a big win
   * @returns
   */
  public isBigWin(amount: number): boolean {
    return false;
  }
  /**
   * Show or hide the win value text
   * @param show show or hide
   * @param duration fade in/out duration
   */
  public showWinValue(
    show: boolean = true,
    duration: number = 0.5
  ): Promise<void> {
    throw new Error('Method not implemented.');
  }

  /**
   * Show an individual, independant win. Resets once complete
   * @param amount win amount to countup to
   * @param finalDelay how long to show for once countup is complete, before hiding
   */
  public showIndividualWin(
    amount: number,
    duration: number = 1,
    finalDelay: number = 1
  ): Promise<void> {
    throw new Error('Method not implemented.');
  }
  /**
   * Show an additional win that will be added onto the current win value
   * @param amount win amount to countup to from existing
   * @param finalDelay how long to show for once countup is complete, before hiding
   */
  public showAdditionalWin(
    amount: number,
    duration: number = 1,
    finalDelay: number = 1
  ): Promise<void> {
    throw new Error('Method not implemented.');
  }
  /**
   * Show the full ceremony with bells and whistles,
   * including big win animations and particle effects
   * @param winAmount the total win amount to countup to
   * @param finalDelay how long to show for once countup is complete, before hiding
   */
  public showCeremony(
    winAmount: number,
    duration: number = 1,
    finalDelay: number = 1
  ): Promise<void> {
    throw new Error('Method not implemented.');
  }

  /**
   * Update the win value text
   * @param amount
   */
  public updateWinValue(amount: number): void {
    throw new Error('Method not implemented.');
  }

  public winCountupTierChange(tier: KumuBigWinTier): void {
    throw new Error('Method not implemented.');
  }
  /* eslint-enable */
}
