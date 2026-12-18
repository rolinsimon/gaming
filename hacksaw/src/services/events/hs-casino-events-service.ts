import { BaseService } from '@kumu/services/base-service';
import { EventsService } from '@kumu/services/events/events-service';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import {
  AssetLoaderEvent,
  AudioEvent,
  GameSettingsEvent,
  IncomingVendorEvent,
  OutgoingVendorEvent,
} from '@kumu/services/services-enums';
import { StateService } from '@kumu/services/state/state-service';
import { Log } from '@kumu/utils';

import { HacksawCasino } from '@hacksaw/schema/hs-casino-schema';
import { registry } from '@kumu/registry/registry';

interface HacksawKmsCasinoAdapterLike {
  init(): void;
}

declare global {
  interface Window {
    hacksawCasino: {
      MoneyHelper: {
        // toCurrency - returns currency formatted string
        toCurrency: (
          val: string,
          shortFormat?: boolean,
          symbolOverride?: string,
          nameAsSymbolFallback?: boolean,
        ) => string;
        // toMoney - returns currency formatted string but without currency symbol (useful for winlines)
        toMoney: (val: string, shortFormat?: boolean) => string;
        // toShortText - returns money value without any formatting
        toShortText: (val: string) => string;
        // toMaxLengthCurrency - returns money value formatted to be as condense as possible
        toMaxLengthCurrency: (
          val: string,
          maxLength: number,
          showDecimals: boolean,
          nameAsSymbolFallback?: boolean,
        ) => string;
        // getDecimalDigits - returns number of decimal digits active currency uses
        getDecimalDigits: () => number;
        // getDecimalSeparator - returns number of decimal digits active currency uses
        getDecimalSeparator: () => string;
        // getThousandsSeparator - returns thousands separator active currency uses
        getThousandsSeparator: () => string;
        // toShortenCurrencyValue
        toShortenCurrencyValue: (
          e: number,
          t?: string,
          A?: number,
          n?: number,
          a?: number,
          i?: number,
        ) => string;
      };
      Translation: {
        ui: () => any;
        game: () => any;
        getGameTranslation: () => string;
      };
      PubSub: {
        getChannel: (channel: string) => any;
      };
    };
  }
}
export type hsCustomUiType = 'SuperTurbo' | 'FeatureBuy' | 'RevealBehavior';
export type hsCustomUiSettings =
  | { available: boolean }
  | { behavior: string }
  | { items: hsBuyBonusSettings[] };

export interface hsUiCustomSettings {
  type: hsCustomUiType;
  settings: hsCustomUiSettings;
}
export interface hsBuyBonusSettings {
  bonusGameId: string;
  name: string;
  description: string;
  volatility: string;
  image: string;
  betCostMultiplier: string;
}

const HacksawCasinoIncomingEvent = {
  initGame: 'initGame',
  startGame: 'startGame',
  roundStarted: 'roundStarted',
  scaleResize: 'scaleResize',
  betAccepted: 'betAccepted',
  betDeclined: 'betDeclined',
  roundEnded: 'roundEnded',
  enableSound: 'enableSound',
  muteSound: 'muteSound',
  enableMusic: 'enableMusic',
  muteMusic: 'muteMusic',
  enableTurbo: 'enableTurbo',
  disableTurbo: 'disableTurbo',
  enableSuperTurbo: 'enableSuperTurbo',
  disableSuperTurbo: 'disableSuperTurbo',
  showResult: 'showResult',
  clickScreen: 'clickScreen',
  dialogClosed: 'dialogClosed',
  hideMaxWin: 'hideMaxWin',
  updateBetLevel: 'updateBetLevel',
  uiElementPressed: 'uiElementPressed',
  betPressed: 'betPressed',
  showErrorDialog: 'showErrorDialog',
  externalChoiceAction: 'externalChoiceAction',
  continue: 'continueAccepted',
} as const;

const HacksawCasinoOutgoingEvent = {
  gameReady: 'gameReady',
  preloaderProgress: 'preloaderProgress',
  gameLoaded: 'gameLoaded',
  gameStarted: 'gameStarted',
  betAcknowledged: 'betAcknowledged',
  gameRoundStarted: 'gameRoundStarted',
  gameRoundCompleted: 'gameRoundCompleted',
  resultDisplay: 'resultDisplay',
  featureEnter: 'featureEnter',
  featureExit: 'featureExit',
  featureRoundStarted: 'featureRoundStarted',
  featureRoundCompleted: 'featureRoundCompleted',
  updateFeatureCounter: 'updateFeatureCounter',
  updateFeatureTotalWin: 'updateFeatureTotalWin',
  showMaxWinDialog: 'showMaxWinDialog',
  hideUi: 'hideUi',
  showUi: 'showUi',
  continue: 'continue',
} as const;

export class HacksawCasinoEventsService extends BaseService {
  protected hacksawCasinoChannel: any;
  protected kmsAdapter?: HacksawKmsCasinoAdapterLike;
  protected initData: HacksawCasino.Init.InitData;
  protected startGameData?: HacksawCasino.Events.StartGameData;
  protected kumuEvents: EventsService;
  protected gameSettingsService: GameSettingsService;
  protected stateService: StateService;
  protected state: {
    onGoingRound: boolean;
    betAcceptedToken: string;
  } = {
    onGoingRound: false,
    betAcceptedToken: null,
  };
  protected gameLoaded: boolean;

  constructor() {
    super();
    this.kumuEvents = registry.getService(EventsService);

    const casinoInitialised = this.initHacksawCasinoPubSub();
    if (casinoInitialised) {
      this.addIncomingEventListeners();
      this.addOutgoingEventListeners();
      void this.initKmsAdapter();
      Log.d('[Hacksaw] initialised');
    } else {
      Log.w('[Hacksaw] not initialised');
    }
  }

  public async init(): Promise<void> {
    this.stateService = registry.getService(StateService);
    this.gameSettingsService = registry.getService(GameSettingsService);
  }

  public getInitData(): HacksawCasino.Init.InitData {
    return this.initData;
  }

  public getStartGameData(): HacksawCasino.Events.StartGameData | undefined {
    return this.startGameData;
  }

  protected initHacksawCasinoPubSub(): boolean {
    this.hacksawCasinoChannel =
      window.hacksawCasino?.PubSub?.getChannel('casino');
    // Log.d(this.hacksawCasinoChannel);

    return !!this.hacksawCasinoChannel;
  }

  protected async initKmsAdapter(): Promise<void> {
    // Opt-in via KMS=1 at Vite start/build. Keeps the adapter out of default
    // real-server bundles (DCE when __KMS__ is false).
    if (!(__KMS__ && (__DEBUG__ || __STAGING__))) {
      return;
    }

    const { HacksawKmsCasinoAdapter } =
      await import('@hacksaw/services/events/hs-kms-casino-adapter');
    this.kmsAdapter = new HacksawKmsCasinoAdapter(this.hacksawCasinoChannel);
    this.kmsAdapter.init();
  }

  protected addIncomingEventListeners(): void {
    // if (__DEBUG__) {
    //   this.hacksawCasinoChannel.subscribeAll((data: any) => {
    //     Log.d('initHacksawCasinoPubSub subscribeAll', data);
    //   });
    // }

    this.hacksawCasinoChannel.subscribe(
      HacksawCasinoIncomingEvent.initGame,
      (data: HacksawCasino.Events.InitGameData) => {
        Log.i(`[Hacksaw] < initGame`, data);
        this.initData = data as HacksawCasino.Init.InitData;
        this.kumuEvents.router.emit(IncomingVendorEvent.onInitGame, data);
      },
    );
    this.hacksawCasinoChannel.subscribe(
      HacksawCasinoIncomingEvent.startGame,
      (data: HacksawCasino.Events.StartGameData) => {
        if (this.gameLoaded === false) {
          Log.w(`[HacksawCasinoEventsService] "startGame" happened before gameLoaded;
          Fix in [slot_xxx]/src/main.js:
              remove everything from main.js`);
        }
        Log.i(`[Hacksaw] < startGame`, data);
        this.startGameData = data;
        this.gameSettingsService.getFinancial().setBetValues(
          data.betLevels.map((levels) => {
            return levels.low / 100;
          }),
        );
        this.kumuEvents.router.emit(IncomingVendorEvent.onStartGame, data);
      },
    );

    this.hacksawCasinoChannel.subscribe(
      HacksawCasinoIncomingEvent.roundStarted,
      (data: HacksawCasino.Events.RoundStartedData) => {
        Log.i(`[Hacksaw] < roundStarted`, data);
        this.state.onGoingRound = true;
        this.state.betAcceptedToken = this.hacksawCasinoChannel.subscribe(
          HacksawCasinoIncomingEvent.betAccepted,
          (data: HacksawCasino.Events.BetAcceptedData) => {
            Log.i(`[Hacksaw] < betAccepted`, data);
            this.gameSettingsService
              .getFinancial()
              .setBet(Number(data.betAmountString) / 100);
            this.kumuEvents.router.emit(
              IncomingVendorEvent.onWagerAccepted,
              data,
            );
          },
        );
        this.kumuEvents.router.emit(IncomingVendorEvent.onRoundStarted, data);
      },
    );

    this.hacksawCasinoChannel.subscribe(
      HacksawCasinoIncomingEvent.betDeclined,
      (data: HacksawCasino.Events.BetDeclinedData) => {
        Log.i(`[Hacksaw] < betDeclined`, data);
        this.state.onGoingRound = false;
        this.hacksawCasinoChannel.unsubscribe(this.state.betAcceptedToken);
        this.state.betAcceptedToken = null;
        this.kumuEvents.router.emit(IncomingVendorEvent.onWagerDeclined);
      },
    );

    this.hacksawCasinoChannel.subscribe(
      HacksawCasinoIncomingEvent.betPressed,
      () => {
        Log.i(`[Hacksaw] < betPressed`);
        this.kumuEvents.router.emit(AudioEvent.onButtonPressed);
      },
    );

    this.hacksawCasinoChannel.subscribe(
      HacksawCasinoIncomingEvent.updateBetLevel,
      () => {
        Log.i(`[Hacksaw] < updateBetLevel`);
        this.kumuEvents.router.emit(AudioEvent.onButtonPressed);
      },
    );

    this.hacksawCasinoChannel.subscribe(
      HacksawCasinoIncomingEvent.uiElementPressed,
      () => {
        // Log.i(`[Hacksaw] < uiElementPressed`);
        this.kumuEvents.router.emit(AudioEvent.onButtonPressed);
      },
    );

    this.hacksawCasinoChannel.subscribe(
      HacksawCasinoIncomingEvent.scaleResize,
      (data: HacksawCasino.Events.ScaleResizeData) => {
        // Log.i(`[Hacksaw] < scaleResize`, data);
        // TODO: handle scale resize ?
        void data; // Parameter required by interface but not used
      },
    );
    this.hacksawCasinoChannel.subscribe(
      HacksawCasinoIncomingEvent.roundEnded,
      (data: HacksawCasino.Events.RoundEndedData) => {
        Log.i(`[Hacksaw] < roundEnded`, data);
        this.state.onGoingRound = false;
        this.hacksawCasinoChannel.unsubscribe(this.state.betAcceptedToken);
        this.state.betAcceptedToken = null;
        this.kumuEvents.router.emit(IncomingVendorEvent.onRoundEnded, data);
      },
    );
    this.hacksawCasinoChannel.subscribe(
      HacksawCasinoIncomingEvent.enableSound,
      () => {
        Log.i(`[Hacksaw] < enableSound`);
        this.kumuEvents.router.emit(AudioEvent.onEnableAudio);
      },
    );
    this.hacksawCasinoChannel.subscribe(
      HacksawCasinoIncomingEvent.muteSound,
      () => {
        Log.i(`[Hacksaw] < muteSound`);
        this.kumuEvents.router.emit(AudioEvent.onMuteAudio);
      },
    );
    this.hacksawCasinoChannel.subscribe(
      HacksawCasinoIncomingEvent.enableMusic,
      () => {
        Log.i(`[Hacksaw] < enableMusic`);
        this.kumuEvents.router.emit(AudioEvent.onEnableMusic);
      },
    );
    this.hacksawCasinoChannel.subscribe(
      HacksawCasinoIncomingEvent.muteMusic,
      () => {
        Log.i(`[Hacksaw] < muteMusic`);
        this.kumuEvents.router.emit(AudioEvent.onMuteMusic);
      },
    );

    this.hacksawCasinoChannel.subscribe(
      HacksawCasinoIncomingEvent.enableTurbo,
      () => {
        Log.i(`[Hacksaw] < enableTurbo`);
        this.kumuEvents.router.emit(GameSettingsEvent.onTurboModeEnable);
      },
    );
    this.hacksawCasinoChannel.subscribe(
      HacksawCasinoIncomingEvent.disableTurbo,
      () => {
        Log.i(`[Hacksaw] < disableTurbo`);
        this.kumuEvents.router.emit(GameSettingsEvent.onTurboModeDisable);
      },
    );
    this.hacksawCasinoChannel.subscribe(
      HacksawCasinoIncomingEvent.enableSuperTurbo,
      () => {
        Log.i(`[Hacksaw] < enableSuperTurbo`);
        this.kumuEvents.router.emit(GameSettingsEvent.onSuperTurboModeEnable);
      },
    );
    this.hacksawCasinoChannel.subscribe(
      HacksawCasinoIncomingEvent.disableSuperTurbo,
      () => {
        Log.i(`[Hacksaw] < disableSuperTurbo`);
        this.kumuEvents.router.emit(GameSettingsEvent.onSuperTurboModeDisable);
      },
    );
    this.hacksawCasinoChannel.subscribe(
      HacksawCasinoIncomingEvent.showResult,
      () => {
        Log.i(`[Hacksaw] < showResult`);
        this.kumuEvents.router.emit(GameSettingsEvent.onSkipSpin);
      },
    );
    this.hacksawCasinoChannel.subscribe(
      HacksawCasinoIncomingEvent.clickScreen,
      () => {
        Log.i(`[Hacksaw] < clickScreen`);
        this.kumuEvents.router.emit(IncomingVendorEvent.onClickScreen);
      },
    );
    this.hacksawCasinoChannel.subscribe(
      HacksawCasinoIncomingEvent.hideMaxWin,
      () => {
        Log.i(`[Hacksaw] < hideMaxWin`);
        this.kumuEvents.router.emit(IncomingVendorEvent.onHideMaxWin);
      },
    );
    this.hacksawCasinoChannel.subscribe(
      HacksawCasinoIncomingEvent.showErrorDialog,
      () => {
        Log.i(`[Hacksaw] < showErrorDialog`);
        this.kumuEvents.router.emit(IncomingVendorEvent.showErrorDialog);
      },
    );
    this.hacksawCasinoChannel.subscribe(
      HacksawCasinoIncomingEvent.continue,
      (data: any) => {
        Log.i(`[Hacksaw] < continue`, data);
        this.kumuEvents.router.emit(
          IncomingVendorEvent.betContinueAccepted,
          data,
        );
      },
    );
  }

  protected addOutgoingEventListeners(): void {
    /**
     * Init/Game events
     *
     * Game ready
     * Preloader progress
     * Game loaded
     * Game started
     */

    // Game ready (for communication)
    this.kumuEvents.router.once(OutgoingVendorEvent.onGameReady, () => {
      Log.i(`[Hacksaw] > gameReady`);
      this.hacksawCasinoChannel.publish(HacksawCasinoOutgoingEvent.gameReady);
    });

    this.kumuEvents.router.on(
      OutgoingVendorEvent.onPreloaderProgress,
      (data) => {
        const { progress } = data;
        const intPerc = parseInt(progress.toString(), 10);
        // Log.i(`[Hacksaw] > preloaderProgress:${intPerc}%`);
        this.hacksawCasinoChannel.publish(
          HacksawCasinoOutgoingEvent.preloaderProgress,
          intPerc,
        );
      },
    );

    // Game started (ready for bets)
    this.kumuEvents.router.once(OutgoingVendorEvent.onGameStarted, () => {
      Log.i(`[Hacksaw] > gameStarted`);
      this.hacksawCasinoChannel.publish(HacksawCasinoOutgoingEvent.gameStarted);
    });

    /**
     * Bet events
     *
     * Bet acknowledged
     * Game round started
     * Display result
     * Game round completed
     */

    this.kumuEvents.router.on(OutgoingVendorEvent.onWagerAcknowledged, () => {
      Log.i(`[Hacksaw] > betAcknowledged`);
      this.hacksawCasinoChannel.publish(
        HacksawCasinoOutgoingEvent.betAcknowledged,
      );
    });

    // Game round started (on bet accepted)
    this.kumuEvents.router.on(OutgoingVendorEvent.onGameRoundStarted, () => {
      Log.i(`[Hacksaw] > gameRoundStarted`);
      this.hacksawCasinoChannel.publish(
        HacksawCasinoOutgoingEvent.gameRoundStarted,
      );
    });

    // on display result
    this.kumuEvents.router.on(OutgoingVendorEvent.onDisplayResult, () => {
      Log.i(`[Hacksaw] > onDisplayResult`);
      this.hacksawCasinoChannel.publish(
        HacksawCasinoOutgoingEvent.resultDisplay,
      );
    });

    // Game round completed
    this.kumuEvents.router.on(OutgoingVendorEvent.onGameRoundCompleted, () => {
      Log.i(`[Hacksaw] > gameRoundCompleted`);
      this.hacksawCasinoChannel.publish(
        HacksawCasinoOutgoingEvent.gameRoundCompleted,
      );
    });

    /**
     * Feature events
     *
     * Feature enter
     * Feature round started
     * Feature round completed
     * Feature update counter
     * Feature exit
     */

    // Feature enter
    this.kumuEvents.router.on(OutgoingVendorEvent.onFeatureEnter, (data) => {
      Log.i(`[Hacksaw] > featureEnter`, data);
      const { featureName } = data;
      this.hacksawCasinoChannel.publish(
        HacksawCasinoOutgoingEvent.featureEnter,
        { featureName },
      );
    });

    // Feature round started
    this.kumuEvents.router.on(
      OutgoingVendorEvent.onFeatureRoundStarted,
      (data) => {
        const { uistate, gameMode } = data;
        Log.i(`[Hacksaw] > featureRoundStarted`, data);
        this.hacksawCasinoChannel.publish(
          HacksawCasinoOutgoingEvent.featureRoundStarted,
          { uistate, gameMode },
        );
      },
    );

    // Feature round completed
    this.kumuEvents.router.on(
      OutgoingVendorEvent.onFeatureRoundCompleted,
      (data) => {
        Log.i(`[Hacksaw] > featureRoundCompleted`, data);
        const { winAmount } = data;
        this.hacksawCasinoChannel.publish(
          HacksawCasinoOutgoingEvent.featureRoundCompleted,
          { winAmount: (winAmount * 100).toFixed(0) },
        );
      },
    );

    // Feature update counter
    this.kumuEvents.router.on(
      OutgoingVendorEvent.onFeatureUpdateCounter,
      (data) => {
        const { counterValue, counterLabel } = data;
        Log.i(`[Hacksaw] > updateFeatureCounter`, data);
        this.hacksawCasinoChannel.publish(
          HacksawCasinoOutgoingEvent.updateFeatureCounter,
          { counterValue: String(counterValue), counterLabel },
        );
      },
    );

    this.kumuEvents.router.on(
      OutgoingVendorEvent.onFeatureUpdateTotalWin,
      (data) => {
        const { totalWin } = data;
        Log.i(`[Hacksaw] > featureUpdateTotalWin`, data);
        this.hacksawCasinoChannel.publish(
          HacksawCasinoOutgoingEvent.updateFeatureTotalWin,
          { totalWinAmount: (totalWin * 100).toFixed(0) },
        );
      },
    );

    // Feature exit
    this.kumuEvents.router.on(OutgoingVendorEvent.onFeatureExit, (data) => {
      const { featureName } = data;
      Log.i(`[Hacksaw] > featureExit`, data);
      this.hacksawCasinoChannel.publish(
        HacksawCasinoOutgoingEvent.featureExit,
        featureName,
      );
    });

    // Dialog closed
    this.kumuEvents.router.on(OutgoingVendorEvent.onShowMaxWin, () => {
      Log.i(`[Hacksaw] > onShowMaxWin`);
      this.hacksawCasinoChannel.publish(
        HacksawCasinoOutgoingEvent.showMaxWinDialog,
      );
      const diag = this.hacksawCasinoChannel.subscribe(
        HacksawCasinoIncomingEvent.dialogClosed,
        () => {
          Log.i(`[Hacksaw] < dialogClosed (max win)`);
          this.hacksawCasinoChannel.unsubscribe(diag);
          this.hacksawCasinoChannel.publish(
            HacksawCasinoIncomingEvent.hideMaxWin,
          );
        },
      );
    });

    // Show UI
    this.kumuEvents.router.on(OutgoingVendorEvent.onShowUi, (data) => {
      Log.i(`[Hacksaw] > showUi`, data);
      this.hacksawCasinoChannel.publish(HacksawCasinoOutgoingEvent.showUi);
    });

    // Hide UI
    this.kumuEvents.router.on(OutgoingVendorEvent.onHideUi, (data) => {
      Log.i(`[Hacksaw] > hideUi`, data);
      this.hacksawCasinoChannel.publish(HacksawCasinoOutgoingEvent.hideUi);
    });

    this.kumuEvents.router.on(OutgoingVendorEvent.onBetContinue, (data) => {
      Log.i(`[Hacksaw] > continue`, data);

      this.hacksawCasinoChannel.publish(
        HacksawCasinoOutgoingEvent.continue,
        data,
      );
    });
  }

  public registerUiCustomSettings(settings: hsUiCustomSettings[]) {
    // Game preload complete
    this.kumuEvents.router.once(AssetLoaderEvent.onLoadComplete, () => {
      if (this.startGameData) {
        Log.w(`[HacksawCasinoEventsService] "startGame" happened before gameLoaded;
        Fix in [slot_xxx]/src/main.js:
            remove everything from main.js`);
      }
      Log.i(`[Hacksaw] > gameLoaded`, settings);
      this.gameLoaded = true;
      this.hacksawCasinoChannel.publish(HacksawCasinoOutgoingEvent.gameLoaded, {
        gameRoundDelays: 5000,
        uiCustomSettings: settings,
      });
    });
  }
}
