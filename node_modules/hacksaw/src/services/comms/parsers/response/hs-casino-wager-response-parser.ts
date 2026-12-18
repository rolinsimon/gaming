import { HacksawCasino } from '@hacksaw/schema/hs-casino-schema';

import { KumuSymbolId } from '@kumu/core-enums';
import { registry } from '@kumu/registry/registry';
import { KumuBuyBonus } from '@kumu/services/comms/data/kumu-buy-bonus';
import { KumuCascade } from '@kumu/services/comms/data/kumu-cascade';
import { KumuFreeSpin } from '@kumu/services/comms/data/kumu-free-spin';
import { KumuReSpin } from '@kumu/services/comms/data/kumu-re-spin';
import { KumuSpin } from '@kumu/services/comms/data/kumu-spin';
import {
  KumuSpinType,
  KumuWagerResponse,
} from '@kumu/services/comms/data/kumu-wager-response';
import { KumuMultiplierWin } from '@kumu/services/comms/data/wins/kumu-multiplier-win';
import { KumuSymbolRemovalWin } from '@kumu/services/comms/data/wins/kumu-symbol-removal-win';
import { KumuWaysWin } from '@kumu/services/comms/data/wins/kumu-ways-win';
import { CommsResponseParser } from '@kumu/services/comms/parser/comms-parser';
import {
  KumuAction,
  KumuActionData,
} from '@kumu/services/comms/schema/request/kumu-action-data';
import { RawResponse } from '@kumu/services/comms/schema/response/kumu-response-data-schema';
import { KumuSymbolPosition } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { i18nService } from '@kumu/services/i18n/i18n-service';
import { hsParseFreeSpinsData } from './hs-parse-free-spins-data';
import { hsParseFreeSpinsExtra } from './hs-parse-free-spins-extra';
import { hsParseFreeSpinsWin } from './hs-parse-free-spins-win';
import { hsParseMaxWin } from './hs-parse-max-win';
import { hsParsePackLuck } from './hs-parse-pack-luck';
import { hsParsePayout } from './hs-parse-payouts';
import { hsParseSpin } from './hs-parse-spin';
import { hsParseWinsWays } from './hs-parse-wins';
import DataEventType = HacksawCasino.Wager.DataEventType;
import Action = HacksawCasino.Wager.Action;

const validActions = [KumuAction.wager, KumuAction.buy, KumuAction.gamble];

export class HacksawCasinoWagerResponseParser extends CommsResponseParser<KumuWagerResponse> {
  /** i18nService {@link i18nService} */
  protected i18nService: i18nService;

  protected revealKeys: string[];
  protected collapseKeys: string[];
  protected gameActions: string[];
  protected parserFunctions: { [key: string]: (...args: any) => void | any };
  protected handleActionFunctions: {
    [key: string]: (
      actionKey: string,
      lastSpin: KumuSpinType,
      data: KumuWagerResponse,
      kumuData: KumuActionData,
      event: HacksawCasino.Wager.Event,
      filteredActions: Map<string, Action[]>,
    ) => void | any;
  };
  protected hacksawCasinoSymbolMap: Record<string, KumuSymbolId>;

  protected boosterBeltRemap: Record<string, number>;
  protected symPosFromGridIndex: Record<number, KumuSymbolPosition>;
  protected packLuckTranslations: Record<string, string>;

  constructor() {
    super();
    this.gameActions = [
      DataEventType.EVENT_WINS,
      DataEventType.EVENT_FREESPINS_EXTRA,
      DataEventType.PACK_LUCK,
      DataEventType.ACTION_PAYOUT,
      // DataEventType.ACTION_DON_WIN,
    ];
    this.registerHandleFunctions();
    this.registerParserFunctions();
    this.i18nService = registry.getService(i18nService);
  }

  public registerHandleFunctions() {
    this.handleActionFunctions = {
      [DataEventType.EVENT_WINS]: this.handleWins.bind(this),
      [DataEventType.EVENT_FREESPINS_EXTRA]:
        this.handleFreespinExtra.bind(this),
      [DataEventType.PACK_LUCK]: this.handlePackLuck.bind(this),
      [DataEventType.ACTION_PAYOUT]: this.handlePayouts.bind(this),
    };
  }

  public registerParserFunctions() {
    this.parserFunctions = {
      [DataEventType.EVENT_SPIN]: hsParseSpin,
      [DataEventType.EVENT_FREESPIN_DATA]: hsParseFreeSpinsData,
      [DataEventType.EVENT_WINS]: hsParseWinsWays,
      [DataEventType.EVENT_FREESPINS_EXTRA]: hsParseFreeSpinsExtra,
      [DataEventType.EVENT_FREESPINS_AWARDED]: hsParseFreeSpinsWin,
      [DataEventType.EVENT_MAX_WIN_REACHED]: hsParseMaxWin,
      [DataEventType.PACK_LUCK]: hsParsePackLuck,
      [DataEventType.ACTION_PAYOUT]: hsParsePayout,
    };
  }

  public validate(
    data: KumuWagerResponse,
    response: RawResponse,
    kumuData: KumuActionData,
  ): boolean {
    return validActions.includes(kumuData.action);
  }

  public parse(
    data: KumuWagerResponse,
    response: HacksawCasino.Wager.ResponseDataSchema,
    kumuData: KumuActionData,
  ): KumuWagerResponse {
    data = kumuData?.wager ?? new KumuWagerResponse();
    this.parseWagerData(data, response, kumuData);
    this.parseFinancials(data, response);
    this.parseLinkedWins(data);
    return data;
  }

  protected parseWagerData(
    data: KumuWagerResponse,
    response: HacksawCasino.Wager.ResponseDataSchema,
    kumuData: KumuActionData,
  ): void {
    response.events.forEach((event: HacksawCasino.Wager.Event) => {
      // ADD SPIN CLASS
      let lastSpin = data.getLastSpin();
      lastSpin = this.handleSpin(
        DataEventType.EVENT_SPIN,
        lastSpin,
        data,
        kumuData,
        event,
      );
      // PARSE WINS
      if (this.revealKeys.concat(this.collapseKeys).includes(event.etn)) {
        this.handleActions(event, lastSpin, data, kumuData);
      } else if (event.etn === DataEventType.EVENT_MAX_WIN_REACHED) {
        this.handleMaxWins(
          DataEventType.EVENT_MAX_WIN_REACHED,
          lastSpin,
          event,
        );
      } else if (event.etn === DataEventType.EVENT_FREESPINS_AWARDED) {
        this.handleFeatureEnter(
          DataEventType.EVENT_FREESPINS_AWARDED,
          lastSpin,
          event,
        );
      } else if (event.etn === DataEventType.EVENT_PACK_OPENING) {
        this.handlePackLuck(
          DataEventType.PACK_LUCK,
          lastSpin,
          data,
          kumuData,
          event,
          new Map(),
        );
      } else if (event.etn === DataEventType.EVENT_PICK) {
        this.handlePick(data, event);
      } else if (event.etn === DataEventType.EVENT_DON_RESULT) {
        if (!event.c.actions) {
          data.gamble.response = {
            amountTo: 0,
            isGambleWin: false,
          };
        }
        this.handleActions(event, lastSpin, data, kumuData);
      }
      this.handleFreeSpinsData(
        DataEventType.EVENT_FREESPIN_DATA,
        lastSpin,
        data,
      );
    });
  }

  protected handleActions(
    event: HacksawCasino.Wager.Event,
    lastSpin: KumuSpinType,
    data: KumuWagerResponse,
    kumuData: KumuActionData,
  ) {
    const actions = event.c.actions;
    if (actions?.length) {
      const filteredActions: Map<string, Action[]> = new Map();
      this.gameActions.forEach((actionKey: string) => {
        filteredActions.set(
          actionKey,
          actions.filter(
            (action: HacksawCasino.Wager.Action) => action.at === actionKey,
          ),
        );
        if (filteredActions.get(actionKey).length) {
          this.handleActionFunctions[actionKey](
            actionKey,
            lastSpin,
            data,
            kumuData,
            event,
            filteredActions,
          );
        }
      });
    }
  }

  protected parseFinancials(
    data: KumuWagerResponse,
    response: HacksawCasino.Wager.ResponseDataSchema,
  ): void {
    data.wager.financial.totalBet = parseFloat(response.betAmountString) / 100;
    data.wager.financial.balance = {
      start: response.balanceBefore.low,
      end: parseFloat(response.rawResponse.accountBalance?.balance) ?? 0,
    };
    const fixedTotalWin = (parseFloat(response.latestWinString) / 100).toFixed(
      2,
    );
    data.wager.financial.totalWin = parseFloat(fixedTotalWin);
  }

  protected parseLinkedWins(data: KumuWagerResponse): void {
    data.wager.spin.forEach((spin) => {
      const waysWins = spin.wins
        .filter((win) => win instanceof KumuWaysWin)
        .filter((win) => win.positions !== undefined);

      const multiplierWins = spin.wins.filter(
        (win) => win instanceof KumuMultiplierWin,
      );

      const symbolRemovalWins = spin.wins.filter(
        (win) => win instanceof KumuSymbolRemovalWin,
      );

      waysWins.forEach((ww) => {
        ww.linkedWins.push(
          ...multiplierWins.filter((mw) => mw.symbol === ww.symbol),
        );
        ww.linkedWins.push(
          ...symbolRemovalWins.filter((rm) => rm.symbol === ww.symbol),
        );
      });
    });
  }

  protected handleSpin(
    actionKey: string,
    lastSpin: KumuSpinType,
    data: KumuWagerResponse,
    kumuData: KumuActionData,
    event: HacksawCasino.Wager.Event,
  ): KumuSpinType {
    let SpinClass = undefined;
    if (this.revealKeys.includes(event.etn)) {
      if (!lastSpin && kumuData.action === KumuAction.buy) {
        SpinClass = KumuBuyBonus;
      } else {
        SpinClass = event.etn === 'reveal' ? KumuSpin : KumuFreeSpin;
      }
    } else if (this.collapseKeys.includes(event.etn)) {
      if (event.etn.includes('respin')) {
        SpinClass = KumuReSpin;
      } else {
        SpinClass = KumuCascade;
      }
    }
    if (SpinClass !== undefined) {
      this.parserFunctions[actionKey](
        data,
        event,
        SpinClass,
        this.hacksawCasinoSymbolMap,
        this.symPosFromGridIndex,
      );
    }
    return data.getLastSpin();
  }

  protected handleFreespinExtra(
    actionKey: string,
    lastSpin: KumuSpinType,
    data: KumuWagerResponse,
    kumuData: KumuActionData,
    event: HacksawCasino.Wager.Event,
    filteredActions: Map<string, Action[]>,
  ) {
    const freeSpinsExtraWins = this.parserFunctions[actionKey](
      filteredActions.get(actionKey),
      event.c.grid,
      this.hacksawCasinoSymbolMap,
      this.symPosFromGridIndex,
      this.boosterBeltRemap,
    );
    lastSpin.wins.push(...freeSpinsExtraWins);
  }

  protected handleWins(
    actionKey: string,
    lastSpin: KumuSpinType,
    data: KumuWagerResponse,
    kumuData: KumuActionData,
    event: HacksawCasino.Wager.Event,
    filteredActions: Map<string, Action[]>,
  ) {
    const wins = this.parserFunctions[actionKey](
      filteredActions.get(actionKey),
      event.c.grid,
      this.hacksawCasinoSymbolMap,
      this.symPosFromGridIndex,
      this.boosterBeltRemap,
    );
    lastSpin.wins.push(...wins);
  }

  protected handleMaxWins(
    actionKey: string,
    lastSpin: KumuSpinType,
    event: HacksawCasino.Wager.Event,
  ) {
    const maxWinData = this.parserFunctions[actionKey](event);
    lastSpin.wins.push(maxWinData);
  }

  protected handleFeatureEnter(
    actionKey: string,
    lastSpin: KumuSpinType,
    event: HacksawCasino.Wager.Event,
  ) {
    const wins = this.parserFunctions[actionKey](event);
    lastSpin.wins.push(...wins);
  }

  protected handleFreeSpinsData(
    actionKey: string,
    lastSpin: KumuSpinType,
    data: KumuWagerResponse,
  ) {
    this.parserFunctions[actionKey](data, lastSpin);
  }

  protected handlePick(
    data: KumuWagerResponse,
    event: HacksawCasino.Wager.Event,
  ) {
    const action = event.c.actions?.find((action) => {
      return (action.at = 'np_totalBonusWin');
    });
    const financial = registry.getService(GameSettingsService).getFinancial();
    const winValue = financial.applyCoinValueOnWinnings(
      parseFloat(action.data.w) / 100,
    );
    const fixedAct = (winValue ?? 0).toFixed(2);
    const actualWinAmount = parseFloat(fixedAct);
    data.gamble = {
      request: { choice: event.c.choice, amountFrom: actualWinAmount },
    };
  }

  protected handlePackLuck(
    actionKey: string,
    lastSpin: KumuSpinType,
    data: KumuWagerResponse,
    kumuData: KumuActionData,
    event: HacksawCasino.Wager.Event,
    filteredActions: Map<string, Action[]>,
  ) {
    void data;
    void kumuData;
    void filteredActions;
    const cardWins = this.parserFunctions[actionKey](
      event,
      this.symPosFromGridIndex,
      this.boosterBeltRemap,
      this.hacksawCasinoSymbolMap,
      registry.getService(i18nService),
      this.packLuckTranslations,
    );
    lastSpin.wins.push(...cardWins);
  }

  protected handlePayouts(
    actionKey: string,
    lastSpin: KumuSpinType,
    data: KumuWagerResponse,
    kumuData: KumuActionData,
    event: HacksawCasino.Wager.Event,
    filteredActions: Map<string, Action[]>,
  ) {
    void actionKey;
    void lastSpin;
    void kumuData;
    void filteredActions;
    // data.gamble = { response: { choice: event.c.actions } };
    this.parserFunctions[actionKey](filteredActions.get(actionKey), data);
  }
}
