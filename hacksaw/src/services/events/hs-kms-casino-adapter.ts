import { registry } from '@kumu/registry/registry';
import { KumuAction } from '@kumu/services/comms/schema/request/kumu-action-data';
import { DebugToolService } from '@kumu/services/debug-tool/debug-tool-service';
import { EventsService } from '@kumu/services/events/events-service';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import {
  AudioEvent,
  IncomingVendorEvent,
  OutgoingVendorEvent,
} from '@kumu/services/services-enums';
import { Log } from '@kumu/utils';

const HacksawKmsCasinoIncomingEvent = {
  betPressed: 'betPressed',
} as const;

const kmsWagerAcceptedDelayMs = 100;
const hacksawSpinButtonSelector = '.CircleButton--place-bet';

interface KmsXhr extends XMLHttpRequest {
  kmsMethod?: string;
  kmsUrl?: string;
}

export class HacksawKmsCasinoAdapter {
  protected static transportGuardInstalled: boolean = false;
  protected static originalFetch: typeof window.fetch;
  protected static originalXhrOpen: typeof XMLHttpRequest.prototype.open;
  protected static originalXhrSend: typeof XMLHttpRequest.prototype.send;

  protected eventsService: EventsService;
  protected localRoundActive: boolean = false;

  constructor(protected hacksawCasinoChannel: any) {
    this.eventsService = registry.getService(EventsService);
  }

  public init(): void {
    if (!(__DEBUG__ || __STAGING__)) {
      return;
    }

    this.installTransportGuard();
    this.addEventListeners();
  }

  protected addEventListeners(): void {
    document.addEventListener(
      'click',
      (event) => this.onDocumentClick(event),
      true
    );

    this.hacksawCasinoChannel.subscribe(
      HacksawKmsCasinoIncomingEvent.betPressed,
      () => this.onBetPressed()
    );

    this.eventsService.router.on(OutgoingVendorEvent.onGameRoundCompleted, () => {
      this.localRoundActive = false;
    });
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (!this.isKmsWagerActive() || this.localRoundActive) {
      return;
    }

    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    const spinButton = target.closest(hacksawSpinButtonSelector);
    if (spinButton === null) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    this.eventsService.router.emit(AudioEvent.onButtonPressed);
    this.onBetPressed();
  }

  protected onBetPressed(): void {
    if (!this.isKmsWagerActive() || this.localRoundActive) {
      return;
    }

    this.localRoundActive = true;
    Log.i('[Hacksaw/KMS] Local wager lifecycle started');
    this.eventsService.router.emit(IncomingVendorEvent.onRoundStarted, {
      kms: true,
    });
    window.setTimeout(() => {
      if (!this.localRoundActive) {
        return;
      }

      this.eventsService.router.emit(IncomingVendorEvent.onWagerAccepted, {
        activeFeatureBuyData: null,
        betAmountString: this.getBetAmountString(),
        kms: true,
        rawResponse: null,
      });
    }, kmsWagerAcceptedDelayMs);
  }

  protected getBetAmountString(): string {
    if (!registry.hasService(GameSettingsService)) {
      return '0';
    }

    const totalBet = registry
      .getService(GameSettingsService)
      .getFinancial()
      .getTotalBet();
    return Math.round(totalBet * 100).toString();
  }

  protected isKmsWagerActive(): boolean {
    return HacksawKmsCasinoAdapter.isKmsWagerActive();
  }

  protected installTransportGuard(): void {
    if (HacksawKmsCasinoAdapter.transportGuardInstalled) {
      return;
    }

    HacksawKmsCasinoAdapter.transportGuardInstalled = true;
    HacksawKmsCasinoAdapter.originalFetch = window.fetch?.bind(window);
    HacksawKmsCasinoAdapter.originalXhrOpen = XMLHttpRequest.prototype.open;
    HacksawKmsCasinoAdapter.originalXhrSend = XMLHttpRequest.prototype.send;

    if (HacksawKmsCasinoAdapter.originalFetch !== undefined) {
      window.fetch = (
        input: RequestInfo | URL,
        init?: RequestInit
      ): Promise<Response> => {
        const url = HacksawKmsCasinoAdapter.getFetchUrl(input);
        const method =
          init?.method ??
          (input instanceof Request ? input.method : undefined) ??
          'GET';

        if (HacksawKmsCasinoAdapter.shouldBlockRequest(url, method)) {
          Log.w('[Hacksaw/KMS] Blocked Hacksaw wager fetch', url);
          return Promise.reject(
            new DOMException('Blocked by KMS mode', 'AbortError')
          );
        }

        return HacksawKmsCasinoAdapter.originalFetch(input, init);
      };
    }

    XMLHttpRequest.prototype.open = function (
      method: string,
      url: string | URL,
      ...args: unknown[]
    ): void {
      const xhr = this as KmsXhr;
      xhr.kmsMethod = method;
      xhr.kmsUrl = url.toString();
      HacksawKmsCasinoAdapter.originalXhrOpen.call(this, method, url, ...args);
    };

    XMLHttpRequest.prototype.send = function (
      body?: Document | XMLHttpRequestBodyInit | null
    ): void {
      const xhr = this as KmsXhr;
      if (
        HacksawKmsCasinoAdapter.shouldBlockRequest(
          xhr.kmsUrl ?? '',
          xhr.kmsMethod ?? 'GET'
        )
      ) {
        Log.w('[Hacksaw/KMS] Blocked Hacksaw wager XHR', xhr.kmsUrl);
        xhr.abort();
        return;
      }

      HacksawKmsCasinoAdapter.originalXhrSend.call(this, body);
    };
  }

  protected static getFetchUrl(input: RequestInfo | URL): string {
    if (typeof input === 'string') {
      return input;
    }

    if (input instanceof URL) {
      return input.href;
    }

    return input.url;
  }

  protected static shouldBlockRequest(url: string, method: string): boolean {
    if (!HacksawKmsCasinoAdapter.isKmsWagerActive()) {
      return false;
    }

    const requestMethod = method.toUpperCase();
    if (['GET', 'HEAD', 'OPTIONS'].includes(requestMethod)) {
      return false;
    }

    const hacksawApi = new URLSearchParams(window.location.search).get('env');
    if (hacksawApi !== null && url.startsWith(hacksawApi)) {
      return true;
    }

    return /hacksawgaming\.com\/api/.test(url);
  }

  protected static isKmsWagerActive(): boolean {
    return (
      (__DEBUG__ || __STAGING__) &&
      registry.hasService(DebugToolService) &&
      registry
        .getService(DebugToolService)
        .hasActiveKmsMockForAction(KumuAction.wager)
    );
  }
}
