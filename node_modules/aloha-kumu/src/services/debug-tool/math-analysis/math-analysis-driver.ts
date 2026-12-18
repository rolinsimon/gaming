import { registry } from '@kumu/registry/registry';
import { CommsService } from '@kumu/services/comms/comms-service';
import { KumuAction } from '@kumu/services/comms/schema/request/kumu-action-data';
import {
  mathAllModesId,
  type MathAnalysisService,
} from '@kumu/services/debug-tool/math-analysis/math-analysis-service';
import { EventsService } from '@kumu/services/events/events-service';
import {
  IncomingVendorEvent,
  OutgoingVendorEvent,
} from '@kumu/services/services-enums';
import { Log } from '@kumu/utils';

const spinButtonSelector = '.CircleButton--place-bet';
const featureSpinClickDelayMs = 50;
const roundEndFallbackMs = 400;
const baseModeId = 'base';

interface FeatureBuyPacket {
  activeFeatureBuyData?: { bonusGameId?: string };
}

/**
 * Asks the Hacksaw shell for rounds and settles them without leaving idle.
 */
export class MathAnalysisDriver {
  protected events: EventsService;
  protected comms: CommsService;
  protected running = false;
  protected modeId = baseModeId;
  protected sampleAll = false;
  protected modeIndex = 0;
  protected roundOpen = false;
  protected accepted = false;
  protected handshakeSent = false;
  protected awaitingRoundEnd = false;
  protected nextRoundSeen = false;
  protected settleTimer: number | null = null;
  protected followUpTimer: number | null = null;

  constructor(protected math: MathAnalysisService) {
    this.events = registry.getService(EventsService);
    this.comms = registry.getService(CommsService);
  }

  public start(modeId: string): void {
    if (__KMS__) {
      this.math.setStatus(
        'Math sampling needs the real Hacksaw server. KMS is blocking wagers.'
      );
      this.math.onSamplerIdle();
      return;
    }

    const modeIds = this.math.getModeIds();
    this.sampleAll = modeId === mathAllModesId;
    if (this.sampleAll && modeIds.length === 0) {
      this.math.setStatus('No modes registered yet.');
      this.math.onSamplerIdle();
      return;
    }

    const first = this.sampleAll
      ? this.nextOpenMode(modeIds, 0)
      : this.math.isPoolFull(modeId || baseModeId)
        ? -1
        : 0;
    if (first < 0) {
      this.math.setStatus(
        `Pool target ${this.math.getPoolTarget()} already reached.`
      );
      this.math.onSamplerIdle();
      return;
    }

    this.stopTimers();
    this.running = true;
    this.modeIndex = first;
    this.modeId = this.sampleAll ? modeIds[first] : modeId || baseModeId;
    this.roundOpen = false;
    this.accepted = false;
    this.handshakeSent = false;
    this.awaitingRoundEnd = false;
    this.nextRoundSeen = false;
    this.addListeners();
    this.math.setStatus(this.sampleStatus());
    this.requestRound();
  }

  public stop(): void {
    this.running = false;
    this.clearFollowUp();
    if (this.awaitingRoundEnd) {
      this.math.setStatus('Stopping after the current round.');
      return;
    }
    if (this.accepted || this.handshakeSent) {
      this.clearSettleTimer();
      this.completeRound();
      return;
    }
    if (!this.roundOpen) {
      this.removeListeners();
      this.math.onSamplerIdle();
      this.math.setStatus('Stopped.');
      return;
    }
    this.math.setStatus('Stopping after the current round.');
  }

  protected addListeners(): void {
    this.removeListeners();
    this.events.router.on(
      IncomingVendorEvent.onRoundStarted,
      this.onRoundStarted,
      this
    );
    this.events.router.on(
      IncomingVendorEvent.onWagerAccepted,
      this.onWagerAccepted,
      this
    );
    this.events.router.on(
      IncomingVendorEvent.onWagerDeclined,
      this.onWagerDeclined,
      this
    );
    this.events.router.on(
      IncomingVendorEvent.onRoundEnded,
      this.onRoundEnded,
      this
    );
  }

  protected removeListeners(): void {
    this.events.router.off(
      IncomingVendorEvent.onRoundStarted,
      this.onRoundStarted,
      this
    );
    this.events.router.off(
      IncomingVendorEvent.onWagerAccepted,
      this.onWagerAccepted,
      this
    );
    this.events.router.off(
      IncomingVendorEvent.onWagerDeclined,
      this.onWagerDeclined,
      this
    );
    this.events.router.off(
      IncomingVendorEvent.onRoundEnded,
      this.onRoundEnded,
      this
    );
  }

  protected onRoundStarted(): void {
    if (!this.math.isSampling()) {
      return;
    }
    this.roundOpen = true;
    if (this.awaitingRoundEnd) {
      this.nextRoundSeen = true;
      return;
    }
    this.clearFollowUp();
  }

  protected onWagerAccepted(data: FeatureBuyPacket): void {
    if (!this.math.isSampling()) {
      return;
    }
    if (this.accepted && !this.awaitingRoundEnd) {
      return;
    }

    this.awaitingRoundEnd = false;
    this.handshakeSent = false;
    this.accepted = true;
    this.roundOpen = true;
    this.clearFollowUp();

    const packetMode = data.activeFeatureBuyData?.bonusGameId || baseModeId;

    try {
      this.comms.reduceResponse(
        {
          action:
            packetMode === baseModeId ? KumuAction.wager : KumuAction.buy,
        },
        data
      );
    } catch (error) {
      Log.w('[MathAnalysis] parse failed', error);
      this.math.setStatus(
        'The wager parsed with an error. The round was still recorded if the packet was readable.'
      );
    }

    this.beginHandshake();
    if (!this.running) {
      this.completeRound();
      return;
    }

    const timeoutMs = this.math.getTimeoutMs();
    const hold =
      packetMode === this.modeId
        ? this.sampleStatus()
        : `Requested ${this.modeId}, server played ${packetMode}. Filed on ${packetMode}.`;
    this.math.setStatus(`${hold} Next sample in ${timeoutMs}ms.`);
    this.settleTimer = window.setTimeout(() => {
      this.settleTimer = null;
      this.completeRound();
    }, timeoutMs);
  }

  protected onRoundEnded(): void {
    if (!this.math.isSampling() || !this.awaitingRoundEnd) {
      return;
    }
    this.awaitingRoundEnd = false;
    this.finishCycle();
  }

  protected onWagerDeclined(): void {
    if (!this.math.isSampling()) {
      return;
    }

    this.roundOpen = false;
    this.accepted = false;
    this.math.setStatus('Bet declined.');
    if (!this.running) {
      this.removeListeners();
      this.math.onSamplerIdle();
      return;
    }

    this.followUpTimer = window.setTimeout(() => {
      this.followUpTimer = null;
      this.requestRound();
    }, this.math.getTimeoutMs());
  }

  protected requestRound(): void {
    if (!this.running || this.accepted || this.roundOpen) {
      return;
    }

    if (this.modeId === baseModeId) {
      if (!this.clickSpin()) {
        this.failRequest(`No spin button found (${spinButtonSelector}).`);
      }
      return;
    }

    this.requestFeatureBuy(this.modeId);
  }

  /**
   * Ask the shell to place this bet with buyBonus set. That is the same
   * packet a confirmed feature buy sends, without opening the buy menu.
   */
  protected requestFeatureBuy(modeId: string): void {
    const channel = hacksawUiChannel();
    if (!channel) {
      this.failRequest('Hacksaw UI channel is not available.');
      return;
    }

    const item = featureBuyItem(modeId, this.math.getModeCost(modeId));
    channel.publish('featureBuyConfirmed', item);

    // Feature-spin modifiers only arm the bet. The shell still needs a spin.
    if (item.get_featureBuyItemType() !== 'FeatureSpinItem') {
      return;
    }

    this.followUpTimer = window.setTimeout(() => {
      this.followUpTimer = null;
      if (!this.running || this.roundOpen || this.accepted) {
        return;
      }
      if (!this.clickSpin()) {
        this.failRequest(`No spin button found (${spinButtonSelector}).`);
      }
    }, featureSpinClickDelayMs);
  }

  protected failRequest(message: string): void {
    this.running = false;
    this.removeListeners();
    this.math.setStatus(message);
    this.math.onSamplerIdle();
  }

  protected beginHandshake(): void {
    if (this.handshakeSent) {
      return;
    }
    this.handshakeSent = true;
    this.events.router.emit(OutgoingVendorEvent.onWagerAcknowledged);
    this.events.router.emit(OutgoingVendorEvent.onGameRoundStarted);
  }

  protected completeRound(): void {
    if (this.awaitingRoundEnd) {
      return;
    }
    this.clearSettleTimer();
    this.beginHandshake();
    this.awaitingRoundEnd = true;
    this.events.router.emit(OutgoingVendorEvent.onDisplayResult);
    this.events.router.emit(OutgoingVendorEvent.onGameRoundCompleted);
    if (!this.awaitingRoundEnd) {
      return;
    }
    if (this.running) {
      this.math.setStatus(`${this.sampleStatus()} Waiting for the round to finish.`);
    }
    this.armRoundEndFallback();
  }

  protected finishCycle(): void {
    this.clearFollowUp();
    const shellContinued = this.nextRoundSeen;
    this.nextRoundSeen = false;
    this.handshakeSent = false;
    this.accepted = false;
    if (!shellContinued) {
      this.roundOpen = false;
    }
    if (!this.running) {
      this.removeListeners();
      this.math.onSamplerIdle();
      this.math.setStatus('Stopped.');
      return;
    }
    if (shellContinued) {
      this.math.setStatus(this.sampleStatus());
      return;
    }
    if (!this.advanceSample()) {
      return;
    }
    this.math.setStatus(this.sampleStatus());
    this.requestRound();
  }

  /**
   * Pick the next request. A single mode repeats until its pool reaches the
   * target. ALL moves to the next mode whose pool is still short, one after
   * another, and finishes when every pool has reached the target.
   * Returns false when the run has stopped.
   */
  protected advanceSample(): boolean {
    const target = this.math.getPoolTarget();

    if (!this.sampleAll) {
      if (this.math.isPoolFull(this.modeId)) {
        this.finishSampling(`Pool target ${target} reached.`);
        return false;
      }
      return true;
    }

    const modeIds = this.math.getModeIds();
    const next = this.nextOpenMode(modeIds, this.modeIndex + 1);
    if (next < 0) {
      this.finishSampling(`Every pool reached ${target}.`);
      return false;
    }
    this.modeIndex = next;
    this.modeId = modeIds[next];
    return true;
  }

  /** Index of the next mode, wrapping round, whose pool is below the target. */
  protected nextOpenMode(modeIds: string[], from: number): number {
    for (let step = 0; step < modeIds.length; step += 1) {
      const index = (from + step) % modeIds.length;
      if (!this.math.isPoolFull(modeIds[index])) {
        return index;
      }
    }
    return -1;
  }

  protected finishSampling(status: string): void {
    this.running = false;
    this.removeListeners();
    this.math.onSamplerIdle();
    this.math.setStatus(status);
  }

  protected sampleStatus(): string {
    const target = this.math.getPoolTarget();
    const pool = this.math.getModeRounds(this.modeId);
    const progress = target > 0 ? ` ${pool}/${target}` : ` ${pool}`;
    if (this.sampleAll) {
      return `ALL, playing ${this.modeId}${progress}.`;
    }
    return `Sampling ${this.modeId}${progress}.`;
  }

  protected armRoundEndFallback(): void {
    this.clearFollowUp();
    this.followUpTimer = window.setTimeout(() => {
      this.followUpTimer = null;
      if (!this.running || !this.awaitingRoundEnd) {
        return;
      }
      const button = document.querySelector(spinButtonSelector);
      if (!(button instanceof HTMLElement) || !isActionable(button)) {
        this.armRoundEndFallback();
        return;
      }
      this.awaitingRoundEnd = false;
      this.finishCycle();
    }, roundEndFallbackMs);
  }

  protected clickSpin(): boolean {
    const button = document.querySelector(spinButtonSelector);
    if (!(button instanceof HTMLElement)) {
      return false;
    }
    button.click();
    return true;
  }

  protected clearSettleTimer(): void {
    if (this.settleTimer !== null) {
      window.clearTimeout(this.settleTimer);
      this.settleTimer = null;
    }
  }

  protected clearFollowUp(): void {
    if (this.followUpTimer !== null) {
      window.clearTimeout(this.followUpTimer);
      this.followUpTimer = null;
    }
  }

  protected stopTimers(): void {
    this.clearSettleTimer();
    this.clearFollowUp();
  }
}

function featureBuyItem(modeId: string, cost: number): {
  bonusGameId: string;
  name: string;
  betCostMultiplier: string;
  get_featureBuyItemType(): string;
} {
  return {
    bonusGameId: modeId,
    name: modeId,
    betCostMultiplier: String(cost),
    get_featureBuyItemType() {
      if (modeId.startsWith('mod_')) {
        return 'FeatureSpinItem';
      }
      if (modeId.startsWith('bob_')) {
        return 'BestOfBonusItem';
      }
      return 'BonusBuyItem';
    },
  };
}

function hacksawUiChannel(): {
  publish(event: string, data: unknown): void;
} | null {
  const casino = (
    window as Window & {
      hacksawCasino?: {
        PubSub?: {
          getChannel(name: string): {
            publish(event: string, data: unknown): void;
          };
        };
      };
    }
  ).hacksawCasino;
  return casino?.PubSub?.getChannel('ui') ?? null;
}

function isActionable(element: HTMLElement): boolean {
  if (element instanceof HTMLButtonElement && element.disabled) {
    return false;
  }
  if (element.getAttribute('aria-disabled') === 'true') {
    return false;
  }
  const style = window.getComputedStyle(element);
  return style.pointerEvents !== 'none' && style.visibility !== 'hidden';
}

