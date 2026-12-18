import { DefaultAnimationAdapter } from '@kumu/components/animation-adapter/default-animation-adapter';
import { registry } from '@kumu/registry/registry';
import { CommsService } from '@kumu/services/comms/comms-service';
import {
  KumuSpinType,
  KumuWagerResponse,
} from '@kumu/services/comms/data/kumu-wager-response';
import { EventsService } from '@kumu/services/events/events-service';
import {
  IStateAnimationProps,
  IStateProps,
} from '@kumu/services/services-interfaces';
import { StateService } from '@kumu/services/state/state-service';
import { Log } from '@kumu/utils';
import { GameSettingsService } from '../game-settings/game-settings-service';
import { SpinBehavior } from '../game-settings/spin-behavior';
import { StateEventSuffix } from '../services-enums';

export class State<P extends IStateProps = IStateProps> {
  /** EventsService {@link EventsService}*/
  protected eventsService: EventsService;
  /** spin behavior from GameSettingsService {@link SpinBehavior} */
  protected animationAdapter: DefaultAnimationAdapter;
  protected spinBehavior: SpinBehavior;
  public stateService: StateService;
  public commsService: CommsService;
  protected properties: P;
  protected enterBreakpoint: boolean;
  protected exitBreakpoint: boolean;

  constructor(props: P) {
    this.properties = props;
    this.stateService = registry.getService(StateService);
    this.commsService = registry.getService(CommsService);
    this.eventsService = registry.getService(EventsService);
    const gameSettingsService = registry.getService(GameSettingsService);
    this.spinBehavior = gameSettingsService.getSpinBehavior();
    this.animationAdapter = registry.getComponent(DefaultAnimationAdapter);
  }

  public get name(): string {
    return this.properties.name;
  }

  public isEnd(): boolean {
    return Boolean(this.properties.end || false);
  }

  public async onEnter(): Promise<void> {
    Log.i(`[${this.properties.name}] onEnter`);
    await Promise.resolve();
  }

  public async onComplete(): Promise<void> {
    this.complete();
    await Promise.resolve();
  }

  public async onSkip(): Promise<void> {
    this.skip();
    await Promise.resolve();
  }

  public async onExit(): Promise<void> {
    await Promise.resolve();
  }
  public getTransition(): Partial<{
    [key in keyof typeof StateEventSuffix]: string;
  }> {
    return this.properties.transitions;
  }

  public getAnimProps(): IStateAnimationProps {
    return (
      this.properties.animProps[this.spinBehavior.reelStateAnimationMode()] ??
      this.properties.animProps.default
    );
  }

  protected complete(): void {
    if (!this.handleSuperState()) {
      this.stateService.complete();
    }
  }

  protected skip(): void {
    if (!this.handleSuperState()) {
      this.stateService.skip();
    }
  }

  protected alternate(): void {
    if (!this.handleSuperState()) {
      this.stateService.alternate();
    }
  }

  protected custom(stateEvent: string): void {
    if (!this.handleSuperState()) {
      this.stateService.custom(stateEvent);
    }
  }

  protected error(msg: string): void {
    if (!this.handleSuperState()) {
      this.stateService.error(msg);
    }
  }

  protected getCurrentWagerResponse(): KumuWagerResponse {
    const wager = <KumuWagerResponse>(
      this.commsService.gameSession().current().response
    );
    return wager;
  }

  protected getCurrentSpin(): KumuSpinType {
    const wager = this.getCurrentWagerResponse();
    return wager.getCurrentSpin();
  }

  protected hasMoreSpins(): boolean {
    const wager = this.getCurrentWagerResponse();
    return wager.hasMoreSpins();
  }

  protected getPreviousSpin(): KumuSpinType {
    const wager = this.getCurrentWagerResponse();
    return wager.getPreviousSpin();
  }

  protected getNextSpin(updateIndex?: boolean): KumuSpinType {
    const wager = this.getCurrentWagerResponse();
    return wager.getNextSpin(updateIndex);
  }

  protected getCurrentFeatureName(): string {
    const buyBonus = registry.getService(GameSettingsService).getBuyBonus();
    return buyBonus.getCurrentFeatureInitName();
  }

  private handleSuperState(): boolean {
    if (this.properties.isChild) {
      this.properties.superState.ready(this.name);
      return true;
    }
    return false;
  }

  public setBreakpoints(enter: boolean, exist: boolean): void {
    this.enterBreakpoint = enter;
    this.exitBreakpoint = exist;
  }

  public getEnterBreakpoint(): boolean {
    return this.enterBreakpoint;
  }

  public getExitBreakpoint(): boolean {
    return this.exitBreakpoint;
  }
}
