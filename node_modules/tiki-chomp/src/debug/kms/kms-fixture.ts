import { KumuReelType } from '@kumu/components/reels/reels-props';
import {
  KmsRawReelData,
  KmsRawResponseData,
  KmsRawSpinData,
} from '@kumu/services/comms/schema/raw/kms/kms-raw-response-schema';
import { KumuAction } from '@kumu/services/comms/schema/request/kumu-action-data';
import {
  KumuActivationData,
  KumuActivationEffect,
  KumuGambleData,
} from '@kumu/services/comms/schema/response/kumu-wager-feature-schema';
import { KumuSymbolPosition } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';

export const boosterBeltVisibleSymbolCount = 5;
export const standardReelCount = 3;
export const standardReelSymbolCount = 3;

/**
 * 3×3 nine-line map (reelIndex, symbolIndex):
 * 0 middle:     (0,1) (1,1) (2,1)
 * 1 top:        (0,0) (1,0) (2,0)
 * 2 bottom:     (0,2) (1,2) (2,2)
 * 3 diag down:  (0,0) (1,1) (2,2)
 * 4 diag up:    (0,2) (1,1) (2,0)
 * 5 V:          (0,0) (1,1) (2,0)
 * 6 caret:      (0,2) (1,1) (2,2)
 * 7 zigzag:     (0,0) (1,2) (2,0)
 * 8 zigzag:     (0,2) (1,0) (2,2)
 *
 * Grid comments are columns left → right (reel 0, 1, 2).
 *
 * Authoring rules:
 * - Any 3×3 line win uses `clearMode: 'allVisible'`. The mouth clears the
 *   whole grid. Drop 2 is a **full new 3×3**, not a survivor tumble.
 * - `cascade.positions` is all nine standard cells. Do not list the belt
 *   station there — the client adds the station for cascade-in after the eat.
 * - Lines may share a cell. List every line fully.
 * - BoosterBelt cells are power-ups or blanks only (GDD p5). Never A/K/Q,
 *   fruit, or scatter. At most four specials in the five-stop window.
 * - Any line win eats BoosterBelt index 2. A power-up is an explicit
 *   `activations[]` entry with its effects. A blank is the same station
 *   activation with `effects: []` — no trail / chilli / apple / wheel
 *   effect, but the cell is still eaten. The next belt window is always
 *   a one-step fill of that hole (`oneStepBeltFill`).
 * - Chilli in station on a win is an explicit `activations[]` entry. Trail
 *   `delta` is line count plus chilli (+5 / +10 / +25).
 * - A chilli wager needs a **second paying drop** so the headdress fly can
 *   apply `previous` to the next line total. That apply drop still eats
 *   its own station (usually a blank).
 * - Royal-remove in station is `RA`/`RK`/`RQ` plus a `symbolRemoval` win for
 *   `A`/`K`/`Q` (no grid positions). `removedSymbols` persists; the next drop
 *   must not show that royal.
 * - Black Hole in station: `BH` activation `mode: 'allVisible'` plus one
 *   linked activation for every visible belt cell, including blanks. Chillis
 *   stack and royal-removes apply; blanks have no effect but are still eaten.
 *   The belt is empty after the suck, then a full new window cascades in.
 * - Line win + scatters on the same drop: `'scatter'` win for every `S` on
 *   the 3×3 plus `collectMeter` `{ symbol: 'S', collected, required, awarded }`.
 *   CHOMP / `cascade.positions` skip `S`. The next drop keeps those `S` at
 *   the highest indices of each standard reel. `collected` is the number of
 *   `S` on that 3×3. `awarded` is `3 × collected` once `collected >= 3`
 *   (table 9 / 12 / 15 / 18 / 21 / 24 / 27). `freeSpins.awarded` stays 0
 *   while the drop still has a line win. A later quiet drop sets
 *   `freeSpins.awarded` to the meter total and adds a `'scatter'`
 *   `KumuFreeSpinWin`. The trail only blooms from `S` on the standard reels.
 * - FS carry-in (A3.15): the quiet award drop's `globalMultiplier.current`
 *   and `removedSymbols` are copied onto every later `type: 'freeSpin'`.
 *   The first free spin pays with `previous` equal to that carried trail.
 *   Removed royals must not reappear. Held `S` do **not** carry onto a
 *   `freeSpin` — each free spin is a new deal. `freeSpins.awarded` stays
 *   0 on play drops (only the quiet award packet sets it).
 * - A quiet FS award must be followed by every `freeSpin` until
 *   `remaining === 0` and `played === total`. Do not stop mid-bonus.
 *   Pad with `remainingDeadFreeSpins` after the last authored play drop.
 * - Golden Apple (A3.16) is FS only. `GA` in station on a winning free
 *   spin is a `station` activation `{ kind: 'freeSpins', amount: 3 }`.
 *   Trail delta is line count only. `freeSpins.total` / `remaining` go
 *   up by 3 on that drop; `awarded` stays 0. Later free spins keep the
 *   bumped total. The station is eaten; the next belt window is a
 *   one-step fill. The rest of the (bumped) total still plays out.
 * - Max-win wheel (A3.22 / A3.23): `MW` in station on a line win is a
 *   `station` activation `{ kind: 'wheel' }` plus a `'wheel'` win.
 *   `prizes` are bet multipliers `[5000, 1000, 500, 250, 200, 100, 50,
 *   25, 10, 5]`. `prizeMultiplier === prizes[resultIndex]`. Payout
 *   `amount` is `totalBet × prizeMultiplier` (cash, not trail). 5000×
 *   also needs a `'maxWin'` win and no later play drop. A mid prize
 *   must not include `maxWin` and must have a later drop.
 * - Bonus gamble (A3.24 / A3.25) sits on the wager as `response.gamble`
 *   after a complete FS round. It is an **offer**, not a pre-picked
 *   result: after FS end the player chooses Collect or Gamble (GDD p6).
 *   `outcome` is only used if they pick Gamble. `multiplier: 2`.
 *   Win: `amountTo === amountFrom * 2`. Lose: `amountTo === 0`.
 *   `financial.totalWin` is the post-gamble cash (`amountTo`).
 *   Omitting `gamble` still shows Collect after a bonus win.
 */
export const chompLineCells: Record<number, [number, number][]> = {
  0: [
    [0, 1],
    [1, 1],
    [2, 1],
  ],
  1: [
    [0, 0],
    [1, 0],
    [2, 0],
  ],
  2: [
    [0, 2],
    [1, 2],
    [2, 2],
  ],
  3: [
    [0, 0],
    [1, 1],
    [2, 2],
  ],
  4: [
    [0, 2],
    [1, 1],
    [2, 0],
  ],
  5: [
    [0, 0],
    [1, 1],
    [2, 0],
  ],
  6: [
    [0, 2],
    [1, 1],
    [2, 2],
  ],
  7: [
    [0, 0],
    [1, 2],
    [2, 0],
  ],
  8: [
    [0, 2],
    [1, 0],
    [2, 2],
  ],
};

export const chilliTrailAmount: Record<string, number> = {
  CH5: 5,
  CH10: 10,
  CH25: 25,
};

export const royalRemoveTarget: Record<string, string> = {
  RA: 'A',
  RK: 'K',
  RQ: 'Q',
};

/** GDD p6–p7 Max Win Wheel sectors (bet multipliers). */
export const maxWinWheelPrizes = [
  5000, 1000, 500, 250, 200, 100, 50, 25, 10, 5,
];

/** GDD p5 BoosterBelt power-ups. Appear only on the belt. */
export const boosterBeltSpecialSymbolIds = new Set([
  'CH5',
  'CH10',
  'CH25',
  'GA',
  'RA',
  'RK',
  'RQ',
  'BH',
  'MW',
]);

export const boosterBeltSymbolIds = new Set([
  ...boosterBeltSpecialSymbolIds,
  'BL',
]);

export const knownChompSymbolIds = new Set([
  'Q',
  'K',
  'A',
  '1',
  '2',
  '4',
  '5',
  'S',
  'CH5',
  'CH10',
  'CH25',
  'GA',
  'RA',
  'RK',
  'RQ',
  'BH',
  'MW',
  'BL',
  'J',
  '3',
  '6',
  'R',
]);

export const allStandardWindowCells = (): KumuSymbolPosition[] =>
  [0, 1, 2].flatMap((reelIndex) =>
    [0, 1, 2].map((symbolIndex) => ({
      reelType: KumuReelType.StandardReel,
      reelIndex,
      symbolIndex,
    })),
  );

/** CHOMP / cascade every standard cell except Free Spins symbols. */
export const allStandardWindowCellsExcept = (
  held: { reelIndex: number; symbolIndex: number }[],
): KumuSymbolPosition[] =>
  allStandardWindowCells().filter(
    (cell) =>
      !held.some(
        (hold) =>
          hold.reelIndex === cell.reelIndex &&
          hold.symbolIndex === cell.symbolIndex,
      ),
  );

export const allBoosterBeltWindowCells = (): KumuSymbolPosition[] =>
  Array.from({ length: boosterBeltVisibleSymbolCount }, (_, symbolIndex) => ({
    reelType: KumuReelType.BoosterBeltReel,
    reelIndex: 0,
    symbolIndex,
  }));

export const noFreeSpins = {
  total: 0,
  played: 0,
  awarded: 0,
  remaining: 0,
} as const;

/** Station fire for BoosterBelt[0] index 2. Empty effects = blank eat. */
export function stationActivation(
  symbol: string,
  effects: KumuActivationEffect[] = [],
): KumuActivationData {
  return {
    symbol,
    position: {
      reelType: KumuReelType.BoosterBeltReel,
      reelIndex: 0,
      symbolIndex: 2,
      symbolId: symbol,
    },
    mode: 'station',
    effects,
  };
}

/**
 * Survivors of `eatenIndexes` become the suffix. `incoming` fills the hole
 * from index 0. `incoming.length` must match `eatenIndexes.length`.
 */
export function oneStepBeltFill(
  symbols: string[],
  eatenIndexes: number[],
  incoming: string[],
): string[] {
  const eaten = new Set(eatenIndexes);
  const remaining = symbols.filter((_, index) => !eaten.has(index));
  return [...incoming, ...remaining];
}

export const blankBeltReel: KmsRawReelData = {
  reelType: KumuReelType.BoosterBeltReel,
  reelIndex: 0,
  reelSet: 'default',
  stopIndex: 0,
  symbols: ['BL', 'BL', 'BL', 'BL', 'BL'],
};

/** Dead 3×3 columns (top → bottom). No line, no S, no Ace. */
const deadFreeSpinGrids: [string, string, string][][] = [
  [
    ['2', '4', '5'],
    ['4', 'K', '2'],
    ['5', '2', '4'],
  ],
  [
    ['4', '2', 'K'],
    ['5', '4', '2'],
    ['2', '5', 'K'],
  ],
  [
    ['K', '5', '2'],
    ['2', '4', '5'],
    ['4', '2', 'K'],
  ],
  [
    ['5', '2', '4'],
    ['2', '5', 'K'],
    ['4', 'K', '2'],
  ],
];

export function standardWindowReels(
  columns: [string, string, string][],
): KmsRawReelData[] {
  return columns.map((symbols, reelIndex) => ({
    reelType: KumuReelType.StandardReel,
    reelIndex,
    reelSet: 'default',
    stopIndex: reelIndex,
    symbols: [...symbols],
  }));
}

export function deadFreeSpin(options: {
  played: number;
  total: number;
  trail: number;
  removedSymbols?: string[];
}): KmsRawSpinData {
  const grid =
    deadFreeSpinGrids[
      (Math.max(options.played, 1) - 1) % deadFreeSpinGrids.length
    ];
  return {
    type: 'freeSpin',
    reels: [
      { ...blankBeltReel, symbols: [...blankBeltReel.symbols] },
      ...standardWindowReels(grid),
    ],
    wins: [],
    features: {
      globalMultiplier: {
        previous: options.trail,
        delta: 0,
        current: options.trail,
      },
      ...(options.removedSymbols === undefined
        ? {}
        : { removedSymbols: [...options.removedSymbols] }),
      activations: [],
    },
    freeSpins: {
      total: options.total,
      played: options.played,
      awarded: 0,
      remaining: options.total - options.played,
    },
  };
}

/** Author the rest of a bonus after the last interesting free spin. */
export function remainingDeadFreeSpins(options: {
  afterPlayed: number;
  total: number;
  trail: number;
  removedSymbols?: string[];
}): KmsRawSpinData[] {
  const packets: KmsRawSpinData[] = [];
  for (
    let played = options.afterPlayed + 1;
    played <= options.total;
    played++
  ) {
    packets.push(
      deadFreeSpin({
        played,
        total: options.total,
        trail: options.trail,
        removedSymbols: options.removedSymbols,
      }),
    );
  }
  return packets;
}

export interface IKmsFixtureMockDefinition {
  id: string;
  label: string;
  tags: string[];
  actions: KumuAction[];
  message: string;
  response: {
    wager: {
      financial: {
        totalBet: number;
        totalWin: number;
        balance: { start: number; end: number };
      };
      spin: KmsRawSpinData[];
      spinIndex?: number;
    };
    gamble?: KumuGambleData;
  };
}

export function createMock(definition: IKmsFixtureMockDefinition) {
  validateFixture(definition);
  return {
    id: definition.id,
    label: definition.label,
    tags: definition.tags,
    actions: definition.actions,
    raw: createRawWagerResponse(definition),
  };
}

function getReel(
  spin: KmsRawSpinData,
  reelType: KumuReelType,
  reelIndex: number,
): KmsRawReelData | undefined {
  return spin.reels.find(
    (reel) => reel.reelType === reelType && reel.reelIndex === reelIndex,
  );
}

function getSymbolAtPosition(
  spin: KmsRawSpinData,
  position: KumuSymbolPosition,
): string | undefined {
  return getReel(spin, position.reelType, position.reelIndex)?.symbols[
    position.symbolIndex
  ];
}

function assertKnownSymbols(symbols: string[], context: string): void {
  const unknownSymbols = symbols.filter(
    (symbol) => !knownChompSymbolIds.has(symbol),
  );
  if (unknownSymbols.length > 0) {
    throw new Error(
      `[KMS] ${context} contains unknown symbols: ${unknownSymbols.join(', ')}`,
    );
  }
}

function assertBoosterBeltSymbols(symbols: string[], context: string): void {
  const invalidSymbols = symbols.filter(
    (symbol) => !boosterBeltSymbolIds.has(symbol),
  );
  if (invalidSymbols.length > 0) {
    throw new Error(
      `[KMS] ${context} may only use BoosterBelt power-ups or blanks (GDD p5). Invalid: ${invalidSymbols.join(', ')}`,
    );
  }
  const specialCount = symbols.filter((symbol) => symbol !== 'BL').length;
  if (specialCount > 4) {
    throw new Error(
      `[KMS] ${context} may have at most 4 special symbols (rest must be blanks). Got ${specialCount}.`,
    );
  }
}

function assertPositionMatchesSymbol(
  spin: KmsRawSpinData,
  positionContext: string,
  position: KumuSymbolPosition,
): void {
  if (position.symbolId === undefined) {
    return;
  }

  const actualSymbol = getSymbolAtPosition(spin, position);
  if (actualSymbol !== position.symbolId) {
    throw new Error(
      `[KMS] ${positionContext} expected ${position.symbolId} at ${position.reelType}[${position.reelIndex}] index ${position.symbolIndex}, got ${actualSymbol ?? 'undefined'}`,
    );
  }
}

function validateFixture(definition: IKmsFixtureMockDefinition): void {
  definition.response.wager.spin.forEach((spin, spinIndex) => {
    const boosterBeltReels = spin.reels.filter(
      (reel) => reel.reelType === KumuReelType.BoosterBeltReel,
    );
    if (boosterBeltReels.length !== 1) {
      throw new Error(
        `[KMS] ${definition.id} spin ${spinIndex} must define exactly one BoosterBelt reel.`,
      );
    }

    const boosterBelt = boosterBeltReels[0];
    if (boosterBelt.symbols.length !== boosterBeltVisibleSymbolCount) {
      throw new Error(
        `[KMS] ${definition.id} spin ${spinIndex} BoosterBelt must define ${boosterBeltVisibleSymbolCount} symbols, got ${boosterBelt.symbols.length}.`,
      );
    }
    assertBoosterBeltSymbols(
      boosterBelt.symbols,
      `${definition.id} spin ${spinIndex} BoosterBelt`,
    );

    const standardReels = spin.reels
      .filter((reel) => reel.reelType === KumuReelType.StandardReel)
      .sort((a, b) => a.reelIndex - b.reelIndex);
    if (standardReels.length !== standardReelCount) {
      throw new Error(
        `[KMS] ${definition.id} spin ${spinIndex} must define ${standardReelCount} Standard reels.`,
      );
    }

    standardReels.forEach((reel, expectedIndex) => {
      if (reel.reelIndex !== expectedIndex) {
        throw new Error(
          `[KMS] ${definition.id} spin ${spinIndex} Standard reel order is missing index ${expectedIndex}.`,
        );
      }
      if (reel.symbols.length !== standardReelSymbolCount) {
        throw new Error(
          `[KMS] ${definition.id} spin ${spinIndex} Standard reel ${reel.reelIndex} must define ${standardReelSymbolCount} symbols, got ${reel.symbols.length}.`,
        );
      }
      assertKnownSymbols(
        reel.symbols,
        `${definition.id} spin ${spinIndex} Standard reel ${reel.reelIndex}`,
      );
    });

    const lineWins = (spin.wins ?? []).filter((win) => win.type === 'lines');
    lineWins.forEach((win, winIndex) => {
      const lineIndex = win.lineIndex;
      const expectedCells = chompLineCells[lineIndex];
      if (expectedCells === undefined) {
        throw new Error(
          `[KMS] ${definition.id} spin ${spinIndex} line win ${winIndex} has unknown lineIndex ${lineIndex}.`,
        );
      }
      const actualCells = (win.positions ?? []).map((position) => [
        position.reelIndex,
        position.symbolIndex,
      ]);
      if (JSON.stringify(actualCells) !== JSON.stringify(expectedCells)) {
        throw new Error(
          `[KMS] ${definition.id} spin ${spinIndex} line ${lineIndex} positions do not match the 9-line map.`,
        );
      }
      const previous = spin.features?.globalMultiplier?.previous ?? 1;
      if (
        previous > 1 &&
        win.payout !== undefined &&
        win.payout.amount !== (win.payout.rawPay ?? 0) * previous
      ) {
        throw new Error(
          `[KMS] ${definition.id} spin ${spinIndex} line ${lineIndex} amount ${win.payout.amount} must equal rawPay ${win.payout.rawPay} × previous ${previous}.`,
        );
      }
    });

    const trail = spin.features?.globalMultiplier;
    if (trail !== undefined && trail.previous + trail.delta !== trail.current) {
      throw new Error(
        `[KMS] ${definition.id} spin ${spinIndex} trail previous ${trail.previous} + delta ${trail.delta} must equal current ${trail.current}.`,
      );
    }

    const chilliDelta = (spin.features?.activations ?? [])
      .flatMap((activation) => activation.effects)
      .filter((effect) => effect.kind === 'multiplierDelta')
      .reduce((sum, effect) => sum + (effect.amount ?? 0), 0);
    if (
      lineWins.length > 0 &&
      trail !== undefined &&
      trail.delta !== lineWins.length + chilliDelta
    ) {
      throw new Error(
        `[KMS] ${definition.id} spin ${spinIndex} trail delta ${trail.delta} must equal line count ${lineWins.length} plus chilli ${chilliDelta}.`,
      );
    }

    spin.wins?.forEach((win, winIndex) => {
      win.positions?.forEach((position, positionIndex) =>
        assertPositionMatchesSymbol(
          spin,
          `${definition.id} spin ${spinIndex} win ${winIndex} position ${positionIndex}`,
          position,
        ),
      );
    });

    const hasWin = (spin.wins?.length ?? 0) > 0;
    if (!hasWin && (spin.features?.activations?.length ?? 0) > 0) {
      throw new Error(
        `[KMS] ${definition.id} spin ${spinIndex} has activations but no wins.`,
      );
    }

    spin.features?.activations?.forEach((activation, activationIndex) => {
      const activationContext = `${definition.id} spin ${spinIndex} activation ${activationIndex}`;
      assertPositionMatchesSymbol(spin, activationContext, activation.position);
      const actualSymbol = getSymbolAtPosition(spin, activation.position);
      if (activation.symbol !== actualSymbol) {
        throw new Error(
          `[KMS] ${activationContext} symbol ${activation.symbol} does not match ${actualSymbol ?? 'undefined'} on the reel.`,
        );
      }
      if (
        activation.position.symbolId !== undefined &&
        activation.symbol !== activation.position.symbolId
      ) {
        throw new Error(
          `[KMS] ${activationContext} symbol ${activation.symbol} does not match position.symbolId ${activation.position.symbolId}.`,
        );
      }
      if (
        activation.mode === 'station' &&
        (activation.position.reelType !== KumuReelType.BoosterBeltReel ||
          activation.position.reelIndex !== 0 ||
          activation.position.symbolIndex !== 2)
      ) {
        throw new Error(
          `[KMS] ${activationContext} station mode must use BoosterBelt[0] index 2.`,
        );
      }
      const expectedChilliAmount = chilliTrailAmount[activation.symbol];
      if (expectedChilliAmount !== undefined) {
        const chilliEffects = activation.effects.filter(
          (effect) => effect.kind === 'multiplierDelta',
        );
        if (
          chilliEffects.length !== 1 ||
          chilliEffects[0].amount !== expectedChilliAmount
        ) {
          throw new Error(
            `[KMS] ${activationContext} ${activation.symbol} must have one multiplierDelta of ${expectedChilliAmount}.`,
          );
        }
      }
      const removedRoyal = royalRemoveTarget[activation.symbol];
      if (removedRoyal !== undefined) {
        const removalEffects = activation.effects.filter(
          (effect) => effect.kind === 'symbolRemoval',
        );
        if (
          removalEffects.length !== 1 ||
          removalEffects[0].symbol !== removedRoyal
        ) {
          throw new Error(
            `[KMS] ${activationContext} ${activation.symbol} must have one symbolRemoval of ${removedRoyal}.`,
          );
        }
        if (!spin.features?.removedSymbols?.includes(removedRoyal)) {
          throw new Error(
            `[KMS] ${activationContext} features.removedSymbols must include ${removedRoyal}.`,
          );
        }
        const removalWin = (spin.wins ?? []).find(
          (win) => win.type === 'symbolRemoval' && win.symbol === removedRoyal,
        );
        if (removalWin === undefined) {
          throw new Error(
            `[KMS] ${activationContext} needs a symbolRemoval win for ${removedRoyal}.`,
          );
        }
      }
      if (activation.symbol === 'GA') {
        if (spin.type !== 'freeSpin') {
          throw new Error(
            `[KMS] ${activationContext} Golden Apple is FS only.`,
          );
        }
        const hasLine = (spin.wins ?? []).some((win) => win.type === 'lines');
        if (!hasLine) {
          throw new Error(
            `[KMS] ${activationContext} Golden Apple must be consumed on a line win.`,
          );
        }
        const appleEffects = activation.effects.filter(
          (effect) => effect.kind === 'freeSpins',
        );
        if (appleEffects.length !== 1 || appleEffects[0].amount !== 3) {
          throw new Error(
            `[KMS] ${activationContext} GA must have one freeSpins effect of 3.`,
          );
        }
      }
      if (activation.symbol === 'MW') {
        const hasLine = (spin.wins ?? []).some((win) => win.type === 'lines');
        if (!hasLine) {
          throw new Error(
            `[KMS] ${activationContext} Max-win wheel must be consumed on a line win.`,
          );
        }
        const wheelEffects = activation.effects.filter(
          (effect) => effect.kind === 'wheel',
        );
        if (wheelEffects.length !== 1) {
          throw new Error(
            `[KMS] ${activationContext} MW must have one wheel effect.`,
          );
        }
        const wheelWin = (spin.wins ?? []).find((win) => win.type === 'wheel');
        if (wheelWin === undefined) {
          throw new Error(`[KMS] ${activationContext} needs a wheel win.`);
        }
      }
    });

    assertBlackHoleCollectsVisible(`${definition.id} spin ${spinIndex}`, spin);
    assertScatterCollectMeter(
      `${definition.id} spin ${spinIndex}`,
      spin,
      definition.response.wager.spin[spinIndex - 1],
    );

    spin.cascade?.positions.forEach((position, positionIndex) =>
      assertPositionMatchesSymbol(
        spin,
        `${definition.id} spin ${spinIndex} cascade position ${positionIndex}`,
        position,
      ),
    );

    if (spin.cascade?.clearMode === 'winning') {
      const uniqueWinCells = uniqueCells(
        (spin.wins ?? []).flatMap((win) => win.positions ?? []),
      );
      const cascadeCells = uniqueCells(spin.cascade.positions);
      if (JSON.stringify(cascadeCells) !== JSON.stringify(uniqueWinCells)) {
        throw new Error(
          `[KMS] ${definition.id} spin ${spinIndex} cascade.positions must be the unique winning cells when clearMode is winning.`,
        );
      }
    }
    if (spin.cascade?.clearMode === 'allVisible') {
      const expected = uniqueCells(
        allStandardWindowCells().filter(
          (position) => getSymbolAtPosition(spin, position) !== 'S',
        ),
      );
      const cascadeCells = uniqueCells(
        (spin.cascade.positions ?? []).filter(
          (position) => position.reelType === KumuReelType.StandardReel,
        ),
      );
      if (JSON.stringify(cascadeCells) !== JSON.stringify(expected)) {
        throw new Error(
          `[KMS] ${definition.id} spin ${spinIndex} cascade.positions must be every standard cell except Free Spins symbols on the 3×3.`,
        );
      }
    }

    assertStationEatenOnChomp(definition.id, spinIndex, spin);

    const nextSpin = definition.response.wager.spin[spinIndex + 1];
    if (nextSpin !== undefined) {
      assertMainArrayFreeSpinsPersist(definition.id, spinIndex, spin, nextSpin);
    }
    if (nextSpin !== undefined && spin.cascade !== undefined) {
      if (spin.cascade.clearMode === 'allVisible') {
        assertBeltFillAfterEat(definition.id, spinIndex, spin, nextSpin);
      } else {
        assertTumbleMatchesNextSpin(definition.id, spinIndex, spin, nextSpin);
      }
    }
    if (
      nextSpin !== undefined &&
      (spin.features?.removedSymbols?.length ?? 0) > 0
    ) {
      assertRemovedRoyalsPersist(
        definition.id,
        spinIndex,
        spin.features.removedSymbols,
        nextSpin,
      );
    }
  });

  assertChilliHasTrailApplyDrop(definition);
  assertFreeSpinCarryIn(definition);
  assertFreeSpinsRoundComplete(definition);
  assertGoldenAppleAddsSpins(definition);
  assertMaxWinWheel(definition);
  assertBonusGamble(definition);
}

function cellKey(position: KumuSymbolPosition): string {
  return `${position.reelType}:${position.reelIndex}:${position.symbolIndex}`;
}

function uniqueCells(
  positions: KumuSymbolPosition[],
): [string, number, number][] {
  const seen = new Set<string>();
  const cells: [string, number, number][] = [];
  positions.forEach((position) => {
    const key = cellKey(position);
    if (seen.has(key)) {
      return;
    }
    seen.add(key);
    cells.push([position.reelType, position.reelIndex, position.symbolIndex]);
  });
  return cells.sort((left, right) =>
    left[0] === right[0]
      ? left[1] === right[1]
        ? left[2] - right[2]
        : left[1] - right[1]
      : left[0].localeCompare(right[0]),
  );
}

function assertRemovedRoyalsPersist(
  fixtureId: string,
  spinIndex: number,
  removedSymbols: string[],
  nextSpin: KmsRawSpinData,
): void {
  const nextRemoved = nextSpin.features?.removedSymbols ?? [];
  removedSymbols.forEach((symbol) => {
    if (!nextRemoved.includes(symbol)) {
      throw new Error(
        `[KMS] ${fixtureId} spin ${spinIndex + 1} dropped persisted removedSymbols ${symbol}.`,
      );
    }
  });
  nextSpin.reels.forEach((reel) => {
    const banned = reel.symbols.filter((symbol) =>
      removedSymbols.includes(symbol),
    );
    if (banned.length > 0) {
      throw new Error(
        `[KMS] ${fixtureId} spin ${spinIndex + 1} ${reel.reelType}[${reel.reelIndex}] still shows removed ${banned.join(', ')}.`,
      );
    }
  });
}

function assertTumbleMatchesNextSpin(
  fixtureId: string,
  spinIndex: number,
  spin: KmsRawSpinData,
  nextSpin: KmsRawSpinData,
): void {
  const removedByReel = new Map<string, Set<number>>();
  uniqueCells([
    ...(spin.wins ?? []).flatMap((win) => win.positions ?? []),
    ...(spin.features?.activations ?? []).map(
      (activation) => activation.position,
    ),
  ]).forEach(([reelType, reelIndex, symbolIndex]) => {
    const key = `${reelType}:${reelIndex}`;
    if (!removedByReel.has(key)) {
      removedByReel.set(key, new Set());
    }
    removedByReel.get(key).add(symbolIndex);
  });

  spin.reels.forEach((reel) => {
    const nextReel = getReel(
      nextSpin,
      reel.reelType as KumuReelType,
      reel.reelIndex,
    );
    if (nextReel === undefined) {
      throw new Error(
        `[KMS] ${fixtureId} spin ${spinIndex + 1} is missing ${reel.reelType}[${reel.reelIndex}].`,
      );
    }

    const removed = removedByReel.get(`${reel.reelType}:${reel.reelIndex}`);
    if (removed === undefined || removed.size === 0) {
      if (JSON.stringify(nextReel.symbols) !== JSON.stringify(reel.symbols)) {
        throw new Error(
          `[KMS] ${fixtureId} spin ${spinIndex + 1} ${reel.reelType}[${reel.reelIndex}] changed but no winning cells left that reel.`,
        );
      }
      return;
    }

    const remaining = reel.symbols.filter((_, index) => !removed.has(index));
    const suffix = nextReel.symbols.slice(
      nextReel.symbols.length - remaining.length,
    );
    if (JSON.stringify(suffix) !== JSON.stringify(remaining)) {
      throw new Error(
        `[KMS] ${fixtureId} spin ${spinIndex + 1} ${reel.reelType}[${reel.reelIndex}] is not a down-tumble of the survivors. Expected suffix ${remaining.join(',')} got ${nextReel.symbols.join(',')}.`,
      );
    }
  });
}

function assertBlackHoleCollectsVisible(
  context: string,
  spin: KmsRawSpinData,
): void {
  const activations = spin.features?.activations ?? [];
  const blackHole = activations.find(
    (activation) => activation.symbol === 'BH',
  );
  if (blackHole === undefined) {
    return;
  }
  if (blackHole.mode !== 'allVisible') {
    throw new Error(
      `[KMS] ${context} Black Hole must use mode allVisible (GDD p5).`,
    );
  }
  if (
    blackHole.position.reelType !== KumuReelType.BoosterBeltReel ||
    blackHole.position.reelIndex !== 0 ||
    blackHole.position.symbolIndex !== 2
  ) {
    throw new Error(
      `[KMS] ${context} Black Hole must sit in BoosterBelt[0] index 2.`,
    );
  }
  const belt = getReel(spin, KumuReelType.BoosterBeltReel, 0);
  if (belt === undefined) {
    return;
  }
  belt.symbols.forEach((symbol, symbolIndex) => {
    const collected = activations.some(
      (activation) =>
        activation.symbol === symbol &&
        activation.position.reelType === KumuReelType.BoosterBeltReel &&
        activation.position.symbolIndex === symbolIndex,
    );
    if (!collected) {
      throw new Error(
        `[KMS] ${context} visible ${symbol} at belt index ${symbolIndex} must be sucked into the mouth with Black Hole.`,
      );
    }
  });
}

function countMainArrayFreeSpinSymbols(spin: KmsRawSpinData): number {
  return spin.reels
    .filter((reel) => reel.reelType === KumuReelType.StandardReel)
    .reduce(
      (count, reel) =>
        count + reel.symbols.filter((symbol) => symbol === 'S').length,
      0,
    );
}

function assertMainArrayFreeSpinsPersist(
  fixtureId: string,
  spinIndex: number,
  spin: KmsRawSpinData,
  nextSpin: KmsRawSpinData,
): void {
  if (nextSpin.type !== 'cascade') {
    return;
  }
  spin.reels
    .filter((reel) => reel.reelType === KumuReelType.StandardReel)
    .forEach((reel) => {
      const stayed = reel.symbols.filter((symbol) => symbol === 'S').length;
      if (stayed === 0) {
        return;
      }
      const nextReel = getReel(
        nextSpin,
        KumuReelType.StandardReel,
        reel.reelIndex,
      );
      if (nextReel === undefined) {
        return;
      }
      const suffix = nextReel.symbols.slice(-stayed);
      if (suffix.some((symbol) => symbol !== 'S')) {
        throw new Error(
          `[KMS] ${fixtureId} spin ${spinIndex + 1} Standard[${reel.reelIndex}] must keep ${stayed} Free Spins symbol(s) at the highest indices. Got ${nextReel.symbols.join(',')}.`,
        );
      }
    });
}

function assertScatterCollectMeter(
  context: string,
  spin: KmsRawSpinData,
  previous?: KmsRawSpinData,
): void {
  const scatterCount = countMainArrayFreeSpinSymbols(spin);
  const meter = spin.features?.collectMeter;
  if (spin.type === 'freeSpin' && scatterCount === 0) {
    return;
  }
  if (
    scatterCount === 0 &&
    (previous?.features?.collectMeter?.collected ?? 0) === 0
  ) {
    return;
  }
  if (meter === undefined) {
    throw new Error(
      `[KMS] ${context} has ${scatterCount} Free Spins symbol(s) on the 3×3 and must set collectMeter.`,
    );
  }
  if (meter.symbol !== 'S') {
    throw new Error(`[KMS] ${context} collectMeter.symbol must be S.`);
  }
  if (meter.collected !== scatterCount) {
    throw new Error(
      `[KMS] ${context} collectMeter.collected ${meter.collected} must equal Free Spins symbols on the main 3×3 (${scatterCount}).`,
    );
  }
  if (scatterCount >= 3 && meter.awarded !== scatterCount * 3) {
    throw new Error(
      `[KMS] ${context} collectMeter.awarded ${meter.awarded} must be 3 × ${scatterCount} scatters.`,
    );
  }
  const lineWins = (spin.wins ?? []).filter((win) => win.type === 'lines');
  const awarded = spin.freeSpins?.awarded ?? 0;
  if (lineWins.length > 0 && awarded > 0) {
    throw new Error(
      `[KMS] ${context} line win + scatters must leave freeSpins.awarded at 0 (chomp → meter → respin).`,
    );
  }
  if (awarded > 0) {
    if (meter.awarded !== awarded) {
      throw new Error(
        `[KMS] ${context} freeSpins.awarded ${awarded} must equal collectMeter.awarded ${meter.awarded}.`,
      );
    }
    const scatterWin = (spin.wins ?? []).find((win) => win.type === 'scatter');
    if (scatterWin === undefined) {
      throw new Error(
        `[KMS] ${context} quiet FS award needs a scatter win (KumuFreeSpinWin).`,
      );
    }
    if ((scatterWin.freeSpinsAwarded ?? 0) !== awarded) {
      throw new Error(
        `[KMS] ${context} scatter freeSpinsAwarded ${scatterWin.freeSpinsAwarded} must equal ${awarded}.`,
      );
    }
  }
}

function assertFreeSpinCarryIn(definition: IKmsFixtureMockDefinition): void {
  const spins = definition.response.wager.spin;
  const awardIndex = spins.findIndex((spin) => {
    const awarded = spin.freeSpins?.awarded ?? 0;
    const hasLine = (spin.wins ?? []).some((win) => win.type === 'lines');
    return awarded > 0 && !hasLine;
  });
  if (awardIndex === -1) {
    return;
  }

  const award = spins[awardIndex];
  const freeSpins = spins
    .slice(awardIndex + 1)
    .filter((spin) => spin.type === 'freeSpin');
  if (freeSpins.length === 0) {
    return;
  }

  const carriedTrail = award.features?.globalMultiplier?.current ?? 1;
  const firstTrail = freeSpins[0].features?.globalMultiplier?.previous ?? 1;
  if (firstTrail !== carriedTrail) {
    throw new Error(
      `[KMS] ${definition.id} first freeSpin must carry trail previous ${carriedTrail} from the FS award drop.`,
    );
  }

  const carriedRemoved = award.features?.removedSymbols ?? [];
  freeSpins.forEach((spin, index) => {
    carriedRemoved.forEach((symbol) => {
      if (!(spin.features?.removedSymbols ?? []).includes(symbol)) {
        throw new Error(
          `[KMS] ${definition.id} freeSpin ${index + 1} dropped carried removedSymbols ${symbol}.`,
        );
      }
    });
    if ((spin.freeSpins?.awarded ?? 0) > 0) {
      throw new Error(
        `[KMS] ${definition.id} freeSpin ${index + 1} must leave freeSpins.awarded at 0 (award is on the quiet drop).`,
      );
    }
  });
}

function assertFreeSpinsRoundComplete(
  definition: IKmsFixtureMockDefinition,
): void {
  const spins = definition.response.wager.spin;
  const awardIndex = spins.findIndex((spin) => {
    const awarded = spin.freeSpins?.awarded ?? 0;
    const hasLine = (spin.wins ?? []).some((win) => win.type === 'lines');
    return awarded > 0 && !hasLine;
  });
  if (awardIndex === -1) {
    return;
  }

  const last = spins[spins.length - 1];
  const played = last.freeSpins?.played ?? 0;
  const total = last.freeSpins?.total ?? 0;
  const remaining = last.freeSpins?.remaining ?? 0;
  if (remaining !== 0 || played !== total || total === 0) {
    throw new Error(
      `[KMS] ${definition.id} FS award must play the whole bonus (last drop remaining 0, played === total). Got played ${played} / total ${total} remaining ${remaining}.`,
    );
  }

  const freeSpins = spins
    .slice(awardIndex + 1)
    .filter((spin) => spin.type === 'freeSpin');
  if (freeSpins.length === 0) {
    throw new Error(`[KMS] ${definition.id} FS award has no freeSpin packets.`);
  }
}

function goldenAppleAmount(spin: KmsRawSpinData): number {
  return (spin.features?.activations ?? [])
    .filter((activation) => activation.symbol === 'GA')
    .flatMap((activation) => activation.effects)
    .filter((effect) => effect.kind === 'freeSpins')
    .reduce((sum, effect) => sum + (effect.amount ?? 0), 0);
}

function assertGoldenAppleAddsSpins(
  definition: IKmsFixtureMockDefinition,
): void {
  const spins = definition.response.wager.spin;
  const appleIndex = spins.findIndex((spin) => goldenAppleAmount(spin) > 0);
  if (appleIndex === -1) {
    return;
  }

  const appleSpin = spins[appleIndex];
  const amount = goldenAppleAmount(appleSpin);
  const prior = spins
    .slice(0, appleIndex)
    .reverse()
    .find((spin) => (spin.freeSpins?.total ?? 0) > 0);
  const priorTotal = prior?.freeSpins?.total ?? 0;
  const total = appleSpin.freeSpins?.total ?? 0;
  const played = appleSpin.freeSpins?.played ?? 0;
  const remaining = appleSpin.freeSpins?.remaining ?? 0;

  if ((appleSpin.freeSpins?.awarded ?? 0) > 0) {
    throw new Error(
      `[KMS] ${definition.id} Golden Apple drop must leave freeSpins.awarded at 0 (the +3 is the activation).`,
    );
  }
  if (total !== priorTotal + amount) {
    throw new Error(
      `[KMS] ${definition.id} Golden Apple drop freeSpins.total ${total} must be prior total ${priorTotal} + ${amount}.`,
    );
  }
  if (remaining !== total - played) {
    throw new Error(
      `[KMS] ${definition.id} Golden Apple drop remaining ${remaining} must equal total ${total} − played ${played}.`,
    );
  }

  spins.slice(appleIndex + 1).forEach((spin, offset) => {
    if ((spin.freeSpins?.total ?? 0) !== total) {
      throw new Error(
        `[KMS] ${definition.id} spin ${appleIndex + 1 + offset} dropped the Golden Apple total ${total}.`,
      );
    }
  });
}

function assertMaxWinWheel(definition: IKmsFixtureMockDefinition): void {
  const spins = definition.response.wager.spin;
  const totalBet = definition.response.wager.financial.totalBet;
  spins.forEach((spin, spinIndex) => {
    const wheelWin = (spin.wins ?? []).find((win) => win.type === 'wheel');
    if (wheelWin === undefined) {
      return;
    }
    const wheel = wheelWin.wheel;
    if (wheel === undefined) {
      throw new Error(
        `[KMS] ${definition.id} spin ${spinIndex} wheel win is missing wheel data.`,
      );
    }
    if (wheel.sectorCount !== wheel.prizes.length) {
      throw new Error(
        `[KMS] ${definition.id} spin ${spinIndex} wheel sectorCount ${wheel.sectorCount} must equal prizes.length ${wheel.prizes.length}.`,
      );
    }
    if (wheel.resultIndex < 0 || wheel.resultIndex >= wheel.prizes.length) {
      throw new Error(
        `[KMS] ${definition.id} spin ${spinIndex} wheel resultIndex ${wheel.resultIndex} is out of range.`,
      );
    }
    if (wheel.prizeMultiplier !== wheel.prizes[wheel.resultIndex]) {
      throw new Error(
        `[KMS] ${definition.id} spin ${spinIndex} prizeMultiplier ${wheel.prizeMultiplier} must equal prizes[${wheel.resultIndex}].`,
      );
    }
    const expectedAmount = totalBet * wheel.prizeMultiplier;
    if ((wheelWin.payout?.amount ?? 0) !== expectedAmount) {
      throw new Error(
        `[KMS] ${definition.id} spin ${spinIndex} wheel amount ${wheelWin.payout?.amount} must equal totalBet ${totalBet} × ${wheel.prizeMultiplier}.`,
      );
    }
    const hasMaxWin = (spin.wins ?? []).some((win) => win.type === 'maxWin');
    if (wheel.prizeMultiplier === 5000) {
      if (!hasMaxWin) {
        throw new Error(
          `[KMS] ${definition.id} spin ${spinIndex} 5000× wheel needs a maxWin win.`,
        );
      }
      if (spins[spinIndex + 1] !== undefined) {
        throw new Error(
          `[KMS] ${definition.id} 5000× wheel must be the last play drop.`,
        );
      }
    } else if (hasMaxWin) {
      throw new Error(
        `[KMS] ${definition.id} spin ${spinIndex} mid-prize wheel must not include maxWin.`,
      );
    } else if (spins[spinIndex + 1] === undefined) {
      throw new Error(
        `[KMS] ${definition.id} mid-prize wheel needs a later drop so the wager can resume.`,
      );
    }
  });
}

function assertChilliHasTrailApplyDrop(
  definition: IKmsFixtureMockDefinition,
): void {
  const spins = definition.response.wager.spin;
  const chilliIndex = spins.findIndex((spin) =>
    (spin.features?.activations ?? []).some(
      (activation) => chilliTrailAmount[activation.symbol] !== undefined,
    ),
  );
  if (chilliIndex === -1) {
    return;
  }
  const applyDrop = spins.slice(chilliIndex + 1).find((spin) => {
    const hasLine = (spin.wins ?? []).some((win) => win.type === 'lines');
    return hasLine && (spin.features?.globalMultiplier?.previous ?? 1) > 1;
  });
  if (applyDrop === undefined) {
    throw new Error(
      `[KMS] ${definition.id} chilli packet needs a later drop that pays with trail.previous > 1.`,
    );
  }
}

function assertStationEatenOnChomp(
  fixtureId: string,
  spinIndex: number,
  spin: KmsRawSpinData,
): void {
  const hasLine = (spin.wins ?? []).some((win) => win.type === 'lines');
  if (!hasLine) {
    return;
  }
  const belt = getReel(spin, KumuReelType.BoosterBeltReel, 0);
  const stationSymbol = belt?.symbols[2];
  const station = (spin.features?.activations ?? []).find(
    (activation) =>
      activation.position.reelType === KumuReelType.BoosterBeltReel &&
      activation.position.reelIndex === 0 &&
      activation.position.symbolIndex === 2,
  );
  if (
    station === undefined ||
    station.symbol !== stationSymbol ||
    station.position.symbolId !== stationSymbol
  ) {
    throw new Error(
      `[KMS] ${fixtureId} spin ${spinIndex} line win must eat BoosterBelt station 2 (${stationSymbol ?? 'missing'}).`,
    );
  }
}

function assertBeltFillAfterEat(
  fixtureId: string,
  spinIndex: number,
  spin: KmsRawSpinData,
  nextSpin: KmsRawSpinData,
): void {
  const belt = getReel(spin, KumuReelType.BoosterBeltReel, 0);
  const nextBelt = getReel(nextSpin, KumuReelType.BoosterBeltReel, 0);
  if (belt === undefined || nextBelt === undefined) {
    return;
  }
  const eaten = new Set(
    (spin.features?.activations ?? [])
      .filter(
        (activation) =>
          activation.position.reelType === KumuReelType.BoosterBeltReel,
      )
      .map((activation) => activation.position.symbolIndex),
  );
  if (eaten.size === 0) {
    if (JSON.stringify(nextBelt.symbols) !== JSON.stringify(belt.symbols)) {
      throw new Error(
        `[KMS] ${fixtureId} spin ${spinIndex + 1} BoosterBelt changed but no station was eaten.`,
      );
    }
    return;
  }
  const remaining = belt.symbols.filter((_, index) => !eaten.has(index));
  const suffix = nextBelt.symbols.slice(
    nextBelt.symbols.length - remaining.length,
  );
  if (JSON.stringify(suffix) !== JSON.stringify(remaining)) {
    throw new Error(
      `[KMS] ${fixtureId} spin ${spinIndex + 1} BoosterBelt is not a one-step fill after the eat. Expected suffix ${remaining.join(',')} got ${nextBelt.symbols.join(',')}.`,
    );
  }
}

function assertBonusGamble(definition: IKmsFixtureMockDefinition): void {
  const gamble = definition.response.gamble?.response;
  if (gamble === undefined) {
    return;
  }

  const awardIndex = definition.response.wager.spin.findIndex((spin) => {
    const awarded = spin.freeSpins?.awarded ?? 0;
    const hasLine = (spin.wins ?? []).some((win) => win.type === 'lines');
    return awarded > 0 && !hasLine;
  });
  if (awardIndex === -1) {
    throw new Error(
      `[KMS] ${definition.id} gamble packet must follow a quiet FS award.`,
    );
  }

  if (gamble.choice === 'collect') {
    if (gamble.amountTo !== gamble.amountFrom) {
      throw new Error(
        `[KMS] ${definition.id} collect amountTo ${gamble.amountTo} must equal amountFrom ${gamble.amountFrom}.`,
      );
    }
  } else if (gamble.choice === 'gamble') {
    if (gamble.multiplier !== 2) {
      throw new Error(
        `[KMS] ${definition.id} gamble multiplier must be 2 (double or nothing).`,
      );
    }
    if (gamble.outcome === 'win') {
      if (gamble.amountTo !== gamble.amountFrom * 2) {
        throw new Error(
          `[KMS] ${definition.id} gamble win amountTo ${gamble.amountTo} must be amountFrom ${gamble.amountFrom} × 2.`,
        );
      }
    } else if (gamble.outcome === 'lose') {
      if (gamble.amountTo !== 0) {
        throw new Error(
          `[KMS] ${definition.id} gamble lose amountTo must be 0.`,
        );
      }
    } else {
      throw new Error(
        `[KMS] ${definition.id} gamble choice needs outcome win or lose.`,
      );
    }
  } else {
    throw new Error(
      `[KMS] ${definition.id} gamble.choice must be collect or gamble.`,
    );
  }

  if (definition.response.wager.financial.totalWin !== gamble.amountTo) {
    throw new Error(
      `[KMS] ${definition.id} financial.totalWin ${definition.response.wager.financial.totalWin} must equal post-gamble amountTo ${gamble.amountTo}.`,
    );
  }
}

function createRawWagerResponse(
  definition: IKmsFixtureMockDefinition,
): KmsRawResponseData {
  return {
    kind: 'wager',
    status: 'ok',
    message: definition.message,
    action: KumuAction.wager,
    wager: {
      financial: { ...definition.response.wager.financial },
      spin: structuredClone(definition.response.wager.spin),
      spinIndex: definition.response.wager.spinIndex ?? 0,
    },
    ...(definition.response.gamble === undefined
      ? {}
      : { gamble: { response: { ...definition.response.gamble.response } } }),
  };
}
