export namespace SC {
  export interface InitPacket {
    initData: InitData;
  }

  export interface InitData {
    gameID: string;
    gameName: string;
    betProfiles: BetProfile[];
    payoutMethods: PayoutMethod[];
    symbolBank: SymbolBank;
    reelSets: ReelSet[];
    paytable: Paytable;
    scenarios: ScenarioData[];
  }

  export interface ScenarioData {
    scenarioName: string;
    tags: string[];
  }

  export interface BetProfile {
    coinAmount: number;
    name: string;
    description: string;
    betCategory: BetModeType;
  }

  export enum BetModeType {
    Basic = 'Basic',
    Ante = 'Ante',
    Side = 'Side',
    Feature = 'Feature',
    Bonus = 'Bonus',
  }

  export interface PayoutMethod {
    tag: string;
    numberOf: number;
  }

  export interface SymbolBank {
    symbols: SymbolVerbose[];
  }

  export interface SymbolVerbose {
    character: string;
    stringName: string;
    identifier: number;
    charsApplicableTo: string;
  }

  export interface SymbolCharOnly {
    character: string;
    count?: number;
  }

  export interface ReelSet {
    name: string;
    defaultReels: string[];
  }

  export interface Paytable {
    winTypeTag: string;
    paytableEntities: PaytableEntity[];
  }

  export interface PaytableEntity {
    symbolChar: string;
    pairs: Pair[];
  }

  export interface Pair {
    lookup: number;
    pay: number;
  }

  export interface WagerData {
    commandOrder: PacketTag[];
    packets: Packets;
  }

  export interface PacketTag {
    category: string;
    context: string;
    packetGroup: string;
    uid: string;
    packet?: Packet;
  }

  export interface Packets {
    game_states: GameStatePacket[];
    message_events: MessageEventPacket[];
    board_spins: BoardSpinPacket[];
    board_drops: BoardDropPacket[];
    board_outcomes: BoardOutcomePacket[];
    board_transforms: BoardTransformPacket[];
    game_wins: GameWinPacket[];
    multiplier_updates?: MultiplierUpdatePacket[];
  }

  export interface Packet {
    uid: string;
    game_state?: GameStateData;
    message_event?: MessageEventData;
    board_spin?: BoardSpinData;
    board_drop?: BoardDropData;
    board_outcome?: BoardOutcomeData;
    board_transform?: BoardTransformData;
    game_win?: GameWin[];
    game_payout?: GameWin[];
    multiplier_update?: MultiplierUpdate;
  }

  /**
   * Game State
   */
  export interface GameStatePacket extends Packet {
    game_state: GameStateData;
  }

  export interface GameStateData {
    transitionType: string;
    stateType: string;
    description: string;
  }

  /**
   * Message Info
   */
  export interface MessageEventPacket extends Packet {
    message_event: MessageEventData;
  }

  export interface MessageEventData {
    state: string;
    eventType: string;
    eventValue?: string;
  }

  export enum DataEventType {
    EVENT_SPIN = 'SPIN',
    EVENT_WINS = 'WINS',
    EVENT_FREESPIN_DATA = 'EVENT_FREESPIN_DATA',
    EVENT_DROP = 'DROP',
    EVENT_FREESPINS_LEFT = 'FREESPINS_LEFT',
    EVENT_FREESPINS_EXTRA = 'FREESPINS_EXTRA',
    EVENT_FREESPINS_AWARDED = 'FREESPINS_AWARDED',
    EVENT_SYMB_BOOST_FAIL = 'SYMB_BOOST_FAIL',
    EVENT_SYMB_BOOST_BY = 'SYMB_BOOST_BY',
    EVENT_SYMB_MULTI_INCREASE = 'SYMB_MULTI_INCREASE',
    EVENT_SYMB_REMOVAL = 'SYMB_REMOVAL',

    OPERATION_REMOVE = 'REMOVE',
    OPERATION_REWRITE = 'REWRITE',
    MULTIPLIER_WIN = 'MULTIPLIER_WIN',
  }

  /**
   * Board Spins
   */
  export interface BoardSpinPacket extends Packet {
    board_spin: BoardSpinData;
  }

  export interface BoardSpinData {
    moveDataType: string;
    moveData: MoveData;
  }

  export interface MoveData {
    boardType: string;
    reelSetName: string;
    reelStops: number[];
    reelSymbolChars: string;
    anticipateReels: number[];
    droppedSymbolsCharMap?: Record<string, string[]>;
  }

  /**
   * Board Drops
   */
  export interface BoardDropPacket extends Packet {
    board_drop: BoardDropData;
  }

  export interface BoardDropData extends BoardSpinData {
    boardType: string;
  }

  /**
   * Board Outcome
   */
  export interface BoardOutcomePacket extends Packet {
    board_outcome: BoardOutcomeData;
  }

  export interface BoardOutcomeData {
    outcomeType: string;
    boardType: string;
    ASCIIBoard: string[];
    spotList: Spot[];
  }

  export interface Spot {
    symbol: SymbolCharOnly;
    position: Position;
  }

  export interface Position {
    boardType: string;
    coord: Coord;
  }

  export interface Coord {
    x: number;
    y: number;
  }

  /**
   * Board Transform
   */
  export interface BoardTransformPacket extends Packet {
    board_transform: BoardTransformData;
  }

  export interface BoardTransformData {
    boardType: string;
    operationType: string;
    transformDatas: TransformData[];
  }

  export interface TransformData {
    transformFrom: TransformSpot;
    transformTo: TransformSpot;
  }

  export interface TransformSpot {
    spot: SpotDetailed;
  }

  export interface SpotDetailed {
    symbol: SymbolCharOnly;
    position: Position[];
    multiplier: number;
    winningSpot: boolean;
  }

  /**
   * GameWins
   */
  export interface GameWinPacket extends Packet {
    game_win?: GameWin[];
    game_payout?: GameWin[];
  }

  export interface GameWin {
    win: Win;
    total: number;
    payout?: Payout;
    basePay?: number;
    count?: number;
  }

  export interface Win {
    symbolChar: string;
    numOfWays: number;
    ofAKind: number;
    calcType?: string;
    direction: string;
    tag: string;

    baseValue?: number;
    count?: number;
    spots?: WinSpot[];
  }

  export interface WinSpot {
    inWin: boolean;
    position: SC.Position[];
    symbol: SymbolCharOnly;
  }

  export interface Payout {
    rawPay: number;
    groupCount: number;
    multiplier: number;
    paySpots: PaySpot[];
  }

  export interface PaySpot {
    symbol: SymbolCharOnly;
    position: Position[];
    multiplier: number;
    winningSpot: boolean;
  }

  export interface FinishData {
    packets: SummaryPacket[];
  }

  export interface SummaryPacket extends Packet {
    state_summary: StateSummary[];
  }

  export interface StateSummary {
    stateKey: string;
    payPack: PayPack;
  }

  export interface PayPack {
    currentPackWinAmounts: { [key: string]: number };
    totalFromPack: number;
    totalIncludingSubStates: number;
  }

  /**
   * Multiplier Updates
   */
  export interface MultiplierUpdatePacket extends Packet {
    multiplier_update: MultiplierUpdate;
  }

  export interface MultiplierUpdate {
    [symbolID: string]: number;
  }
}
