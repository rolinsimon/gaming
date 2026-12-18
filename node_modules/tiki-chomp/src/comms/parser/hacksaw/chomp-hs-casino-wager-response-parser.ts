import {
  ChompBoosterBeltRemap,
  ChompSymbolIdMap,
  ChompSymbolNameMap,
  ChompSymPosFromGridIndex,
} from '@game/setup/hacksaw/chomp-hs-symbol-map';
import { HacksawCasino } from '@hacksaw/schema/hs-casino-schema';
import { HacksawCasinoWagerResponseParser } from '@hacksaw/services/comms/parsers/response/hs-casino-wager-response-parser';
import { hsParseSpinSeparateGrid } from '@hacksaw/services/comms/parsers/response/hs-parse-spin-separate-grid';
import { KumuReelType } from '@kumu/components/reels/reels-props';
import {
  KumuSpinType,
  KumuWagerResponse,
} from '@kumu/services/comms/data/kumu-wager-response';
import { KumuLinesWin } from '@kumu/services/comms/data/wins/kumu-lines-win';
import { isKmsRawResponseData } from '@kumu/services/comms/schema/raw/kms/kms-raw-response-schema';
import { KumuActionData } from '@kumu/services/comms/schema/request/kumu-action-data';
import { RawResponse } from '@kumu/services/comms/schema/response/kumu-response-data-schema';
import { KumuReelData } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { hsParseChompApplyMultiplier } from './chomp-parse-apply-multiplier';
import { hsParseChompBlackHole } from './chomp-parse-black-hole';
import { hsParseChompBlank } from './chomp-parse-blank';
import { hsParseChompChillies } from './chomp-parse-chillies';
import { chompParseFreeSpinsWin } from './chomp-parse-free-spins-win';
import { hsParseChompGoldenApple } from './chomp-parse-golden-apple';
import { hsParseChompLowRemoves } from './chomp-parse-low-removes';
import { hsParseChompMaxWinWheel } from './chomp-parse-maxwin-wheel';
import { hsParseChomMultiplierLadder as hsParseChomMultiplierSteps } from './chomp-parse-multiplier-steps';
import { hsParseChompCollectScatter } from './chomp-parse-scatters';
import { chompParseWinsLines } from './chomp-parse-wins-lines';
import DataEventType = HacksawCasino.Wager.DataEventType;
import Action = HacksawCasino.Wager.Action;

export enum ChompActionEventType {
  // BONUS_FEATURE_WON = 'bonusfeaturewon',
  BONUS_EVENT_WINS = 'npgw',
  APPLY_MULTIPLIER = 'totalWin',
  BONUS_APPLY_MULTIPLIER = 'np_totalWin',
  BLACK_HOLE_BOOSTER = 'blackholeBooster',
  GOLDEN_APPLE_BOOSTER = 'goldenAppleBooster',
  CHILLI_BOOSTER = 'chilliBooster',
  COLLECT_SCATTERS = 'collectScatters',
  MAXWIN_WHEEL_BOOSTER = 'maxWinWheelBooster',
  BLANK_BOOSTER = 'blankBooster',
  LOW_REMOVE_BOOSTER = 'lowRemoveBooster',
  MULTIPLIER_STEP = 'multiplierSteps',
}
export enum ActivationsEffectsKindType {
  MULTIPLIER_DELTA = 'multiplierDelta',
  FREESPINS = 'freeSpins',
  WHEEL = 'wheel',
  SYMBOL_REMOVAL = 'symbolRemoval',
}

export class ChompHSCasinoWagerResponseParser extends HacksawCasinoWagerResponseParser {
  private currentMultiplier = 1;
  constructor() {
    super();
    this.revealKeys = [
      'reveal',
      'fs_reveal',
      'fs_2_reveal',
      'fs_3_reveal',
      'fs_4_reveal',
    ];
    this.collapseKeys = [
      'respin',
      'fs_respin',
      'fs_2_respin',
      'fs_3_respin',
      'fs_4_respin',
    ];
    this.hacksawCasinoSymbolMap = ChompSymbolIdMap;
    this.symPosFromGridIndex = ChompSymPosFromGridIndex;
    this.boosterBeltRemap = ChompBoosterBeltRemap;
    this.gameActions = this.gameActions.concat(
      Object.values(ChompActionEventType),
    );
  }

  public registerHandleFunctions() {
    super.registerHandleFunctions();
    this.handleActionFunctions[ChompActionEventType.GOLDEN_APPLE_BOOSTER] =
      this.handleGoldenApple.bind(this);
    this.handleActionFunctions[ChompActionEventType.MULTIPLIER_STEP] =
      this.handleMultiplierSteps.bind(this);
    this.handleActionFunctions[ChompActionEventType.CHILLI_BOOSTER] =
      this.handleChillies.bind(this);
    this.handleActionFunctions[ChompActionEventType.COLLECT_SCATTERS] =
      this.handleScatters.bind(this);
    this.handleActionFunctions[ChompActionEventType.BLACK_HOLE_BOOSTER] =
      this.handleBlackHole.bind(this);
    this.handleActionFunctions[ChompActionEventType.BLANK_BOOSTER] =
      this.handleBlank.bind(this);
    this.handleActionFunctions[ChompActionEventType.MAXWIN_WHEEL_BOOSTER] =
      this.handleMaxWin.bind(this);
    this.handleActionFunctions[ChompActionEventType.LOW_REMOVE_BOOSTER] =
      this.handleLowRemove.bind(this);
    this.handleActionFunctions[ChompActionEventType.APPLY_MULTIPLIER] =
      this.handleApplyMultiplier.bind(this);
    this.handleActionFunctions[ChompActionEventType.BONUS_APPLY_MULTIPLIER] =
      this.handleApplyMultiplier.bind(this);
    this.handleActionFunctions[ChompActionEventType.BONUS_EVENT_WINS] =
      this.handleWins.bind(this);
  }
  public registerParserFunctions() {
    super.registerParserFunctions();
    this.parserFunctions[DataEventType.EVENT_SPIN] = hsParseSpinSeparateGrid;
    this.parserFunctions[DataEventType.EVENT_WINS] = chompParseWinsLines;
    this.parserFunctions[ChompActionEventType.BONUS_EVENT_WINS] =
      chompParseWinsLines;
    this.parserFunctions[ChompActionEventType.GOLDEN_APPLE_BOOSTER] =
      hsParseChompGoldenApple;
    this.parserFunctions[ChompActionEventType.MULTIPLIER_STEP] =
      hsParseChomMultiplierSteps;
    this.parserFunctions[ChompActionEventType.CHILLI_BOOSTER] =
      hsParseChompChillies;
    this.parserFunctions[ChompActionEventType.COLLECT_SCATTERS] =
      hsParseChompCollectScatter;
    this.parserFunctions[ChompActionEventType.BLACK_HOLE_BOOSTER] =
      hsParseChompBlackHole;
    this.parserFunctions[ChompActionEventType.BLANK_BOOSTER] =
      hsParseChompBlank;
    this.parserFunctions[ChompActionEventType.MAXWIN_WHEEL_BOOSTER] =
      hsParseChompMaxWinWheel;
    this.parserFunctions[ChompActionEventType.LOW_REMOVE_BOOSTER] =
      hsParseChompLowRemoves;
    this.parserFunctions[ChompActionEventType.APPLY_MULTIPLIER] =
      hsParseChompApplyMultiplier;
    this.parserFunctions[ChompActionEventType.BONUS_APPLY_MULTIPLIER] =
      hsParseChompApplyMultiplier;
    this.parserFunctions[DataEventType.EVENT_FREESPINS_AWARDED] =
      chompParseFreeSpinsWin;
  }

  protected parseWagerData(
    data: KumuWagerResponse,
    response: HacksawCasino.Wager.ResponseDataSchema,
    kumuData: KumuActionData,
  ): void {
    this.currentMultiplier = 1;
    super.parseWagerData(data, response, kumuData);
  }
  protected handleFeatureEnter(
    actionKey: string,
    lastSpin: KumuSpinType,
    event: HacksawCasino.Wager.Event,
  ) {
    const wins = this.parserFunctions[actionKey](event, lastSpin);
    lastSpin.wins.push(...wins);
  }

  protected handleSpin(
    actionKey: string,
    lastSpin: KumuSpinType,
    data: KumuWagerResponse,
    kumuData: KumuActionData,
    event: HacksawCasino.Wager.Event,
  ): KumuSpinType {
    const spin = super.handleSpin(actionKey, lastSpin, data, kumuData, event);
    if (spin.features === undefined) {
      spin.features = { activations: [] };
    }
    return spin;
  }

  protected handleWins(
    actionKey: string,
    lastSpin: KumuSpinType,
    data: KumuWagerResponse,
    kumuData: KumuActionData,
    event: HacksawCasino.Wager.Event,
    filteredActions: Map<string, Action[]>,
  ) {
    void kumuData;
    const wins = this.parserFunctions[actionKey](
      filteredActions.get(actionKey),
      event.c.grid,
      this.hacksawCasinoSymbolMap,
      this.symPosFromGridIndex,
      this.boosterBeltRemap,
      this.currentMultiplier,
    );
    lastSpin.wins.push(...wins);
    lastSpin.wins.forEach((win) => {
      if (win instanceof KumuLinesWin) {
        if (win.symbol === ChompSymbolNameMap.Scatter) {
          if (lastSpin.features.collectMeter) {
            lastSpin.features.collectMeter.collected += win.positions.length;
          } else {
            lastSpin.features.collectMeter = {
              symbol: win.symbol,
              collected: win.positions.length,
              previous: 0,
            };
          }
        }
      }
    });
    const hasWin: boolean = lastSpin.wins.some((win) => {
      return win instanceof KumuLinesWin;
    });
    if (hasWin === true) {
      lastSpin.reels.forEach((reel: KumuReelData) => {
        if (reel.reelType === KumuReelType.StandardReel) {
          lastSpin.removes.push(
            ...reel.symbols.map((symbol: string, index: number) => {
              return {
                symbol: symbol,
                position: {
                  reelType: KumuReelType.StandardReel,
                  reelIndex: reel.reelIndex,
                  symbolIndex: index,
                  symbolId: symbol,
                },
              };
            }),
          );
        }
      });
    }
  }

  protected handleGoldenApple(
    actionKey: string,
    lastSpin: KumuSpinType,
    data: KumuWagerResponse,
    kumuData: KumuActionData,
    event: HacksawCasino.Wager.Event,
    filteredActions: Map<string, Action[]>,
  ) {
    void data;
    void kumuData;
    void event;
    const goldenAppleWins = this.parserFunctions[actionKey](
      filteredActions.get(actionKey),
      this.hacksawCasinoSymbolMap,
      data,
    );
    lastSpin.wins.push(...goldenAppleWins.wins);
    lastSpin.features.activations.push(...goldenAppleWins.activations);
  }

  protected handleMultiplierSteps(
    actionKey: string,
    lastSpin: KumuSpinType,
    data: KumuWagerResponse,
    kumuData: KumuActionData,
    event: HacksawCasino.Wager.Event,
    filteredActions: Map<string, Action[]>,
  ) {
    void data;
    void kumuData;
    void event;
    this.parserFunctions[actionKey](filteredActions.get(actionKey), lastSpin);

    this.currentMultiplier = lastSpin.features.globalMultiplier.current;
  }

  protected handleApplyMultiplier(
    actionKey: string,
    lastSpin: KumuSpinType,
    data: KumuWagerResponse,
    kumuData: KumuActionData,
    event: HacksawCasino.Wager.Event,
    filteredActions: Map<string, Action[]>,
  ) {
    void data;
    void kumuData;
    void event;
    this.parserFunctions[actionKey](filteredActions.get(actionKey), lastSpin);
  }

  protected handleChillies(
    actionKey: string,
    lastSpin: KumuSpinType,
    data: KumuWagerResponse,
    kumuData: KumuActionData,
    event: HacksawCasino.Wager.Event,
    filteredActions: Map<string, Action[]>,
  ) {
    void data;
    void kumuData;
    void event;
    const chillies = this.parserFunctions[actionKey](
      filteredActions.get(actionKey),
      this.hacksawCasinoSymbolMap,
      lastSpin,
    );
    lastSpin.features.activations.push(...chillies.activations);
  }

  protected handleLowRemove(
    actionKey: string,
    lastSpin: KumuSpinType,
    data: KumuWagerResponse,
    kumuData: KumuActionData,
    event: HacksawCasino.Wager.Event,
    filteredActions: Map<string, Action[]>,
  ) {
    void data;
    void kumuData;
    void event;
    const lowRemoves = this.parserFunctions[actionKey](
      filteredActions.get(actionKey),
      lastSpin,
      this.hacksawCasinoSymbolMap,
    );
    lastSpin.features.activations.push(...lowRemoves.activations);
  }

  protected handleScatters(
    actionKey: string,
    lastSpin: KumuSpinType,
    data: KumuWagerResponse,
    kumuData: KumuActionData,
    event: HacksawCasino.Wager.Event,
    filteredActions: Map<string, Action[]>,
  ) {
    void data;
    void kumuData;
    void event;
    this.parserFunctions[actionKey](
      filteredActions.get(actionKey),
      lastSpin,
      event.c.grid,
      this.hacksawCasinoSymbolMap,
      this.symPosFromGridIndex,
      this.boosterBeltRemap,
    );
  }

  protected handleBlackHole(
    actionKey: string,
    lastSpin: KumuSpinType,
    data: KumuWagerResponse,
    kumuData: KumuActionData,
    event: HacksawCasino.Wager.Event,
    filteredActions: Map<string, Action[]>,
  ) {
    void data;
    void kumuData;
    void event;
    const blackHole = this.parserFunctions[actionKey](
      filteredActions.get(actionKey),
      this.hacksawCasinoSymbolMap,
    );
    lastSpin.features.activations.push(...blackHole.activations);

    lastSpin.reels.forEach((reel: KumuReelData) => {
      if (reel.reelType === KumuReelType.BoosterBeltReel) {
        lastSpin.removes.push(
          ...reel.symbols.map((symbol: string, index: number) => {
            return {
              symbol: symbol,
              position: {
                reelType: KumuReelType.BoosterBeltReel,
                reelIndex: reel.reelIndex,
                symbolIndex: index,
                symbolId: symbol,
              },
            };
          }),
        );
      }
    });
  }

  protected handleBlank(
    actionKey: string,
    lastSpin: KumuSpinType,
    data: KumuWagerResponse,
    kumuData: KumuActionData,
    event: HacksawCasino.Wager.Event,
    filteredActions: Map<string, Action[]>,
  ) {
    void data;
    void kumuData;
    void event;
    const blank = this.parserFunctions[actionKey](
      filteredActions.get(actionKey),
      this.hacksawCasinoSymbolMap,
    );
    lastSpin.features.activations.push(...blank.activations);
  }

  protected handleMaxWin(
    actionKey: string,
    lastSpin: KumuSpinType,
    data: KumuWagerResponse,
    kumuData: KumuActionData,
    event: HacksawCasino.Wager.Event,
    filteredActions: Map<string, Action[]>,
  ) {
    void data;
    void kumuData;
    void event;
    const beltGrid = event.c.actions.filter(
      (action: HacksawCasino.Wager.Action) =>
        action.at === DataEventType.EVENT_SPIN_BELT,
    )[0].data.g;
    const wheelWinAction = event.c.actions.find(
      (action: HacksawCasino.Wager.Action) => action.at === 'wheelWin',
    );

    const wheel = this.parserFunctions[actionKey](
      filteredActions.get(actionKey),
      wheelWinAction,
      beltGrid,
      this.hacksawCasinoSymbolMap,
    );

    lastSpin.wins.push(...wheel.wins);
    lastSpin.features.activations.push(...wheel.activations);
  }

  public validate(
    data: KumuWagerResponse,
    response: RawResponse,
    kumuData: KumuActionData,
  ): boolean {
    return (
      super.validate(data, response, kumuData) &&
      !isKmsRawResponseData(response)
    );
  }
}
