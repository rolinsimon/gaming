import { KumuResponseDataSchema } from '@kumu/services/comms/schema/response/kumu-response-data-schema';

export namespace HacksawCasino {
  export interface BetLevel {
    high: number;
    low: number;
  }
  export namespace Events {
    export interface InitGameData {
      channel: string; // Indicates if game was launch via desktop or mobile channel.
      language: string; // Language game was launched in.
    }

    export interface StartGameData {
      betLevels: BetLevel[];
      betLevelsString: string[]; // Array(String) with all bet levels.
      betLevelIndex: number; // The initial bet level index.
      disabledSlamStop: boolean; // If slam stop should be disabled.
      disabledAutoplay: boolean; // If autoplay is disabled.
      disabledTurbo: boolean; // If turbo is disabled.
      disabledSuperTurbo: boolean; // If super turbo is disabled.
      featureBuyData: any; // Available feature/bonus buy.
      gameInfoData: any; // Includes game configuration, see Game Configuration
      uiMargins: any; // TODO.
      jurisdiction: string;
    }

    export interface RoundStartedData {
      bonusBuyId: string; // Bonus buy game ID, ex 'mod_bonus'
      isFeatureSpin: boolean; // If a feature spin bonus buy is active.
    }

    export interface ScaleResizeData {
      // ..
    }

    export interface BetDeclinedData {
      // ..
    }

    export interface BuyBonusData {
      betCostMultiplier: string;
      betCostMultiplierBaseGameEffect: boolean;
      bonusGameId: string;
      customClassName: string;
      description: string;
      expectedRtp: number;
      featureBuyItemType: string;
      image: string;
      name: string;
      volatility: string;
      volatility2: string;
    }

    export interface BetAcceptedData {
      activeFeatureBuyData: BuyBonusData;
      roundId: string; // Round ID.
      betAmountString: string; // Bet amount in string-cents used for this round.
      bonusFeatureWon: boolean; // If a bonus feature was (will be) won during this round.
      events: any; // Events for round, see Event Flow.
      rawResponse: RoundEndedData;
    }

    export interface RoundEndedData {
      balance: string;
      betAmount: string;
      isInternalReplay: boolean;
      net: string;
      netTotal: string;
      ongoingRoundsCount: number;
      roundId: string;
      win: string;
    }
  }

  export namespace Init {
    export interface InitData {
      channel: string;
      branding: string;
      language: string;
      mode: number;
      betLevelIndex: number;
      disabledNosleep: boolean;
      gameId: number;
      useScreenPixels: boolean;
      maxPixelRatio: any;
      currency: string;
      localStorageIdentifier: string;
    }

    export interface ResponseDataSchema {
      autoCollectAfter: number;
      betLevelIndex: number;
      betLevels: BetLevel[];
      betLevelsString: string[];
      defaultBetAmount: DefaultBetAmount;
      defaultBetAmountString: string;
      disabledAutoplay: boolean;
      disabledSlamStop: boolean;
      disabledSuperTurbo: boolean;
      disabledTurbo: boolean;
      featureBuyData: FeatureBuyData[];
      gameInfoData: GameInfoData;
      jurisdiction: string;
      maxExposure: MaxExposure;
      maxExposureString: string;
      rollbackAfter: number;
      serverGameVersion: string;
      serverVersion: string;
      uiMargins: UiMargins;
      customLaunchData: any;
      parallelRoundsSupport: boolean;
    }

    export interface DefaultBetAmount {
      high: number;
      low: number;
    }

    export interface FeatureBuyData {
      bonusGameId: string;
      betCostMultiplier: string;
      expectedRtp: number;
    }

    export interface GameInfoData {
      reelSets: ReelSet[];
      symbols: Symbol[];
      lines: string[][];
      baseBetLevel: string;
      gameSpecificInfo: any;
      rtp: number;
      hitFrequency: number;
      oddsOfMaxWin: string;
      jackpotSizeCents: string;
      maximumWinMultiplier: string;
    }

    export interface ReelSet {
      name: string;
      reels: Reel[];
    }

    export interface Reel {
      index: string;
      symbols: string[];
    }

    export interface Symbol {
      id: string;
      name: string;
      payouts: Payouts;
      isWild: string;
      isScatter: string;
    }

    export interface Payouts {
      _3?: string;
      _4?: string;
      _5_inf?: string;
    }

    export interface MaxExposure {
      high: number;
      low: number;
    }

    export interface UiMargins {
      top: number;
      right: number;
      bottom: number;
      left: number;
    }
  }

  export namespace Wager {
    export enum DataEventType {
      EVENT_SPIN = 'spin',
      EVENT_SPIN_BELT = 'boosterBelt',
      EVENT_WINS = 'gridwin',
      EVENT_FREESPIN_DATA = 'freespin_data',
      EVENT_FREESPINS_EXTRA = 'retrigger',
      EVENT_FREESPINS_AWARDED = 'feature_enter',
      EVENT_MAX_WIN_REACHED = 'max_win_reached',
      EVENT_PACK_OPENING = 'pack_opening',
      PACK_LUCK = 'packLuckCardReveal',
      EVENT_PICK = 'pick',
      ACTION_PAYOUT = 'payout',
      ACTION_DON_WIN = 'donWin',
      EVENT_DON_RESULT = 'don_result',
    }

    export interface ResponseDataSchema extends KumuResponseDataSchema {
      events: Event[];
      possibleActions: any[];
      decimalSeparator: string;
      roundId: string;
      betAmount: BetAmount;
      betAmountString: string;
      betAmountInclFeatureBuy: BetAmountInclFeatureBuy;
      betAmountInclFeatureBuyString: string;
      latestWin: LatestWin;
      latestWinString: string;
      offerId: any;
      funmode: boolean;
      jackpotWin: any;
      balanceBefore: BalanceBefore;
      balanceBeforeString: string;
      rawResponse: RawResponse;
      bonusFeatureWon: any;
      activeFeatureBuyData: any;
    }

    export interface Event {
      et: number;
      etn: string;
      en: string;
      ba: string;
      bc: string;
      wa: string;
      wc: string;
      awa: string;
      awc: string;
      c: C;
    }

    export interface C {
      actions?: Action[];
      reelSet: string;
      stops?: string[];
      grid: string;
      bonusFeatureWon?: string;
      bonusFeatureCount?: string;
      packSize?: string;
      packName?: string;
      cardCount?: string;
      choice?: string;
    }

    export interface Action {
      at: string;
      data: Data;
    }

    export interface Data {
      i?: string | string[];
      h?: string;
      s?: string;
      v?: string;
      t?: string | string[];
      w?: string;
      p?: string | string[];
      m?: string;
      g?: string;
      syms?: number[];
      baseWinAmount?: string;
      winAmount?: string;
      winMultiplier?: string;
      winMultipliers?: number[] | string[];
      symbol?: string;
      mask?: string;
      count?: string;
      ways?: string;
      newM?: string | string[];
      prevM?: string | string[];
      oldCount?: string;
      newCount?: string;
      boosterPos?: string;
      oldM?: string;
      rarity?: string;
      oldGlobalM?: string;
      newGlobalM?: string;
      wheelResult?: IWheelResult;
      totalWinSum?: string;
    }

    interface IWheelResult {
      at: string;
      data: {
        result: { value: string };
        stop: string;
        name: string;
      };
    }
    export interface BetAmount {
      high: number;
      low: number;
    }

    export interface BetAmountInclFeatureBuy {
      high: number;
      low: number;
    }

    export interface LatestWin {
      high: number;
      low: number;
    }

    export interface BalanceBefore {
      high: number;
      low: number;
    }

    export interface RawResponse {
      round: Round;
      promotionNoLongerAvailable: boolean;
      promotionWin: any;
      offer: any;
      freeRoundOffer: any;
      statusCode: number;
      statusMessage: string;
      accountBalance: AccountBalance;
      statusData: any;
      dialog: any;
      customData: any;
      serverTime: string;
    }

    export interface Round {
      status: string;
      jackpotWin: any;
      roundId: string;
      possibleActions: any[];
      events: Event2[];
    }

    export interface Event2 {
      et: number;
      etn: string;
      en: string;
      ba: string;
      bc: string;
      wa: string;
      wc: string;
      awa: string;
      awc: string;
      c: C2;
    }

    export interface C2 {
      actions?: Action2[];
      reelSet: string;
      stops?: string[];
      grid: string;
    }

    export interface Action2 {
      at: string;
      data: Data2;
    }

    export interface Data2 {
      i?: string;
      h?: string;
      winAmount?: string;
      symbol?: string;
      mask?: string;
      count?: string;
      cardRarity?: string;
      cardId?: string;
    }

    export interface AccountBalance {
      currencyCode: string;
      balance: string;
      realBalance: any;
      bonusBalance: any;
    }
  }
}
