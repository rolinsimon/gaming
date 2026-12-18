import { KumuStates, urlParamNames } from '@kumu/core-enums';
import { registry } from '@kumu/registry/registry';
import { BaseService } from '@kumu/services/base-service';
import {
  MATH_BUCKET_COUNT,
  mathBucketIndex,
  mathBucketLabel,
} from '@kumu/services/debug-tool/math-analysis/math-analysis-buckets';
import { MathAnalysisDriver } from '@kumu/services/debug-tool/math-analysis/math-analysis-driver';
import { EventsService } from '@kumu/services/events/events-service';
import { IncomingVendorEvent } from '@kumu/services/services-enums';
import { StateService } from '@kumu/services/state/state-service';

const storagePrefix = 'math-analysis-v1';
const legacyStorageKey = storagePrefix;
const dedupeLimit = 200;
const baseModeId = 'base';
const defaultTimeoutMs = 100;
/** Sampling target that plays every registered mode, then counts as one sample. */
export const mathAllModesId = 'all';

export interface MathAnalysisSampler {
  start(modeId: string): void;
  stop(): void;
}

export interface MathRoundRecord {
  roundId: string;
  modeId: string;
  winMultiplier: number;
  stakeMultiplier: number;
  winCents: number;
  triggeredFeatureIds: string[];
  /** Per-wager metrics that occurred on this round. Each id counts once. */
  metricIds?: string[];
  /** Spins played in this round (reveals). Denominator of per-spin metrics. */
  spins?: number;
  /** Per-spin metrics: how many spins of this round each id occurred on. */
  spinMetricCounts?: Record<string, number>;
}

/** What a manual metric is measured against. */
export type MathMetricBasis = 'wager' | 'spin';

export interface MathMaxWin {
  maxWinMultiplier?: number;
  maxExposureCents?: number;
}

export interface MathChartPot {
  label: string;
  winSum: number;
  /** Share of stake returned by this pot. */
  rtp: number;
  /** Running RTP through this pot, as a fraction. */
  cumulative: number;
}

export interface MathTriggerView {
  id: string;
  label: string;
  count: number;
  rate: number;
}

export interface MathManualView {
  id: string;
  label: string;
  title: string;
  basis: MathMetricBasis;
  count: number;
  /** Wagers or spins the count is measured against. */
  total: number;
  rate: number;
}

export interface MathModeView {
  id: string;
  label: string;
  rounds: number;
  stake: number;
  rtp: number;
  hitRate: number;
  /** Rounds whose win covered the amount paid, as a fraction of rounds. */
  breakEvenRate: number | null;
  /** Rounds that paid nothing, as a fraction of rounds. */
  zeroRate: number;
  /** Population standard deviation of win / stake. */
  stdDev: number | null;
  observedMax: number;
  maxWinHits: number;
  pots: MathChartPot[];
  triggers: MathTriggerView[];
  manuals: MathManualView[];
}

export interface MathAnalysisView {
  modes: { id: string; label: string }[];
  selectedModeId: string;
  timeoutMs: number;
  /** Rounds each mode should reach before sampling stops. 0 runs until Stop. */
  poolTarget: number;
  sampling: boolean;
  status: string;
  maxWinMultiplier: number | null;
  maxExposureCents: number | null;
  mode: MathModeView | null;
}

interface StoredMode {
  label: string;
  costMultiplier: number;
  rounds: number;
  winningRounds: number;
  breakEvenRounds: number;
  /** Rounds included in breakEvenRounds and the return moments. */
  momentRounds: number;
  /** Sum of win/stake for momentRounds. */
  sumReturn: number;
  /** Sum of (win/stake)^2 for momentRounds. */
  sumReturnSquares: number;
  stake: number;
  buckets: number[];
  maxBucket: number;
  maxWinHits: number;
  observedMax: number;
  triggers: Record<string, number>;
  /** Wagers in which each per-wager metric occurred. */
  metrics: Record<string, number>;
  /** Spins on which each per-spin metric occurred. */
  spinMetrics: Record<string, number>;
  /** Wagers recorded since metrics were tracked. Denominator of per-wager metrics. */
  metricRounds: number;
  /** Spins recorded since metrics were tracked. Denominator of per-spin metrics. */
  metricSpins: number;
}

interface StoredProfile {
  v: 1;
  timeoutMs: number;
  poolTarget: number;
  selectedModeId: string;
  maxWinMultiplier: number | null;
  maxExposureCents: number | null;
  modeOrder: string[];
  modes: Record<string, StoredMode>;
  features: Record<string, string>;
  metricOrder: string[];
  metricCatalog: Record<
    string,
    { label: string; title: string; basis?: MathMetricBasis }
  >;
}

type ProfileListener = (view: MathAnalysisView) => void;

export class MathAnalysisService extends BaseService {
  protected profile: StoredProfile;
  protected sampling = false;
  protected status = '';
  protected sampler: MathAnalysisSampler | null = null;
  protected listeners = new Set<ProfileListener>();
  protected recentRoundIds: string[] = [];
  protected recentRoundIdSet = new Set<string>();
  /** URL `gameid`. Selects the server, including the RTP variant. */
  protected urlGameId = '';
  /** Hacksaw initData.gameId. Identifies the game. */
  protected initGameId = '';

  constructor() {
    super();
    this.urlGameId = readUrlGameId();
    this.profile = this.loadStored() ?? emptyProfile();
  }

  public init(): Promise<void> {
    if (!this.sampler) {
      this.sampler = new MathAnalysisDriver(this);
    }
    if (registry.hasService(EventsService)) {
      const events = registry.getService(EventsService);
      events.router.off(IncomingVendorEvent.onInitGame, this.onInitGame, this);
      events.router.on(IncomingVendorEvent.onInitGame, this.onInitGame, this);
    }
    return Promise.resolve();
  }

  /**
   * Remember the Hacksaw init game id and load the profile stored for
   * this URL variant plus that id.
   */
  public setInitGameId(gameId: string | number | null | undefined): void {
    if (gameId === null || gameId === undefined || gameId === '') {
      return;
    }
    const next = String(gameId).trim();
    if (!next || next === this.initGameId) {
      return;
    }
    this.initGameId = next;
    const stored = this.loadStored();
    if (stored && profileRounds(stored) > profileRounds(this.profile)) {
      this.profile = stored;
    }
    this.persist();
    this.notify();
  }

  public setSampler(sampler: MathAnalysisSampler): void {
    this.sampler = sampler;
  }

  public subscribe(listener: ProfileListener): () => void {
    this.listeners.add(listener);
    listener(this.getView());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getView(): MathAnalysisView {
    const selectedModeId =
      this.profile.selectedModeId === mathAllModesId
        ? mathAllModesId
        : this.profile.modes[this.profile.selectedModeId]
          ? this.profile.selectedModeId
          : (this.profile.modeOrder[0] ?? baseModeId);
    const chartModeId =
      selectedModeId === mathAllModesId
        ? (this.profile.modeOrder[0] ?? baseModeId)
        : selectedModeId;

    return {
      modes: this.profile.modeOrder.map((id) => ({
        id,
        label: this.profile.modes[id]?.label ?? id,
      })),
      selectedModeId,
      timeoutMs: this.profile.timeoutMs,
      poolTarget: this.getPoolTarget(),
      sampling: this.sampling,
      status: this.status,
      maxWinMultiplier: this.profile.maxWinMultiplier,
      maxExposureCents: this.profile.maxExposureCents,
      mode: this.profile.modes[chartModeId]
        ? this.toModeView(chartModeId)
        : null,
    };
  }

  public isSampling(): boolean {
    return this.sampling;
  }

  public getTimeoutMs(): number {
    return this.profile.timeoutMs;
  }

  public setTimeoutMs(timeoutMs: number): void {
    const next = Number.isFinite(timeoutMs)
      ? Math.max(0, Math.round(timeoutMs))
      : defaultTimeoutMs;
    this.profile.timeoutMs = next;
    this.persist();
    this.notify();
  }

  /** Rounds each mode should reach before sampling stops. 0 runs until Stop. */
  public getPoolTarget(): number {
    const target = this.profile.poolTarget;
    return Number.isFinite(target) && target > 0 ? Math.round(target) : 0;
  }

  public setPoolTarget(poolTarget: number): void {
    this.profile.poolTarget =
      Number.isFinite(poolTarget) && poolTarget > 0
        ? Math.round(poolTarget)
        : 0;
    this.persist();
    this.notify();
  }

  public getModeRounds(modeId: string): number {
    return this.profile.modes[modeId]?.rounds ?? 0;
  }

  /** True when a target is set and this mode's pool has reached it. */
  public isPoolFull(modeId: string): boolean {
    const target = this.getPoolTarget();
    return target > 0 && this.getModeRounds(modeId) >= target;
  }

  public getModeIds(): string[] {
    return this.profile.modeOrder.filter((id) => this.profile.modes[id]);
  }

  public setStatus(status: string): void {
    this.status = status;
    this.notify();
  }

  public selectMode(modeId: string): void {
    if (modeId !== mathAllModesId && !this.profile.modes[modeId]) {
      return;
    }
    this.profile.selectedModeId = modeId;
    this.persist();
    this.notify();
  }

  public getModeCost(modeId: string): number {
    const cost = this.profile.modes[modeId]?.costMultiplier;
    return Number.isFinite(cost) && cost > 0 ? cost : 1;
  }

  public registerMode(
    id: string,
    label: string,
    costMultiplier = 1
  ): void {
    const existing = this.profile.modes[id];
    if (existing) {
      existing.label = label;
      if (Number.isFinite(costMultiplier) && costMultiplier > 0) {
        existing.costMultiplier = costMultiplier;
      }
    } else {
      this.profile.modes[id] = emptyMode(
        label,
        Number.isFinite(costMultiplier) && costMultiplier > 0
          ? costMultiplier
          : 1
      );
      this.profile.modeOrder.push(id);
    }
    this.persist();
    this.notify();
  }

  public registerFeature(id: string, label: string): void {
    this.profile.features[id] = label;
    this.persist();
    this.notify();
  }

  /**
   * Make these the only manual metrics. Metrics that are no longer declared
   * are dropped along with their counts.
   */
  public setMetrics(
    metrics: {
      id: string;
      label: string;
      title: string;
      basis?: MathMetricBasis;
    }[]
  ): void {
    const keep = new Set(metrics.map((metric) => metric.id));
    this.profile.metricOrder = [];
    this.profile.metricCatalog = {};
    for (const mode of Object.values(this.profile.modes)) {
      for (const counts of [mode.metrics, mode.spinMetrics]) {
        for (const id of Object.keys(counts ?? {})) {
          if (!keep.has(id)) {
            delete counts[id];
          }
        }
      }
    }
    for (const metric of metrics) {
      this.registerMetric(metric.id, metric.label, metric.title, metric.basis);
    }
  }

  /**
   * Declare a manual metric. A 'wager' metric is the share of wagers where it
   * occurs, a 'spin' metric the share of spins.
   */
  public registerMetric(
    id: string,
    label: string,
    title: string,
    basis: MathMetricBasis = 'wager'
  ): void {
    if (!id) {
      return;
    }
    if (!this.profile.metricCatalog) {
      this.profile.metricCatalog = {};
    }
    if (!this.profile.metricOrder) {
      this.profile.metricOrder = [];
    }
    if (!this.profile.metricOrder.includes(id)) {
      this.profile.metricOrder.push(id);
    }
    this.profile.metricCatalog[id] = { label, title, basis };
    this.persist();
    this.notify();
  }

  public setMaxWin(maxWin: MathMaxWin): void {
    const multiplier = positiveFinite(maxWin.maxWinMultiplier);
    const exposure = positiveFinite(maxWin.maxExposureCents);
    if (multiplier !== null) {
      this.profile.maxWinMultiplier = multiplier;
    }
    if (exposure !== null) {
      this.profile.maxExposureCents = exposure;
    }
    this.persist();
    this.notify();
  }

  public recordRound(round: MathRoundRecord): void {
    if (!round.roundId || this.hasSeenRound(round.roundId)) {
      return;
    }

    const winMultiplier = Number(round.winMultiplier);
    const stakeMultiplier = Number(round.stakeMultiplier);
    if (!Number.isFinite(winMultiplier) || winMultiplier < 0) {
      return;
    }

    this.rememberRound(round.roundId);

    const modeId = round.modeId || baseModeId;
    if (!this.profile.modes[modeId]) {
      this.registerMode(modeId, modeId);
    }
    const mode = this.profile.modes[modeId];
    const stake =
      Number.isFinite(stakeMultiplier) && stakeMultiplier > 0
        ? stakeMultiplier
        : 1;

    mode.rounds += 1;
    mode.stake = round6(mode.stake + stake);
    const returned = winMultiplier / stake;
    mode.momentRounds += 1;
    mode.sumReturn += returned;
    mode.sumReturnSquares += returned * returned;
    if (winMultiplier > 0) {
      mode.winningRounds += 1;
    }
    if (winMultiplier >= stake) {
      mode.breakEvenRounds += 1;
    }
    if (winMultiplier > mode.observedMax) {
      mode.observedMax = round6(winMultiplier);
    }

    if (this.isMaxWin(winMultiplier, round.winCents)) {
      mode.maxWinHits += 1;
      mode.maxBucket = round6(mode.maxBucket + winMultiplier);
    } else {
      const index = mathBucketIndex(winMultiplier);
      mode.buckets[index] = round6(mode.buckets[index] + winMultiplier);
    }

    for (const featureId of round.triggeredFeatureIds) {
      if (!featureId) {
        continue;
      }
      mode.triggers[featureId] = (mode.triggers[featureId] ?? 0) + 1;
      if (!this.profile.features[featureId]) {
        this.profile.features[featureId] = featureId;
      }
    }

    for (const metricId of new Set(round.metricIds ?? [])) {
      if (!metricId) {
        continue;
      }
      if (!mode.metrics) {
        mode.metrics = {};
      }
      mode.metrics[metricId] = (mode.metrics[metricId] ?? 0) + 1;
    }

    const spins = Math.max(0, Math.round(Number(round.spins) || 0));
    mode.metricRounds = (mode.metricRounds ?? 0) + 1;
    mode.metricSpins = (mode.metricSpins ?? 0) + spins;
    if (!mode.spinMetrics) {
      mode.spinMetrics = {};
    }
    for (const [metricId, count] of Object.entries(
      round.spinMetricCounts ?? {}
    )) {
      // A metric cannot occur on more spins than the round had.
      const occurrences = Math.min(finiteCount(count), spins);
      if (!metricId || occurrences <= 0) {
        continue;
      }
      mode.spinMetrics[metricId] =
        (mode.spinMetrics[metricId] ?? 0) + occurrences;
    }

    this.persist();
    this.notify();
  }

  public start(modeId: string): void {
    if (this.sampling) {
      return;
    }
    if (!this.isIdle()) {
      this.setStatus('Finish the current round before sampling.');
      return;
    }
    if (modeId === mathAllModesId || this.profile.modes[modeId]) {
      this.profile.selectedModeId = modeId;
      this.persist();
    }
    this.sampling = true;
    this.status = '';
    this.notify();
    this.sampler?.start(modeId);
  }

  public stop(): void {
    if (!this.sampler) {
      this.sampling = false;
      this.notify();
      return;
    }
    this.sampler.stop();
  }

  /** Called by the sampler once the shell round, if any, has been settled. */
  public onSamplerIdle(): void {
    this.sampling = false;
    this.notify();
  }

  protected isIdle(): boolean {
    if (!registry.hasService(StateService)) {
      return false;
    }
    return (
      registry.getService(StateService).getCurrentState()?.name ===
      KumuStates.IDLE
    );
  }

  public clear(modeId?: string): void {
    const ids =
      !modeId || modeId === mathAllModesId
        ? [...this.profile.modeOrder]
        : [modeId];
    for (const id of ids) {
      const mode = this.profile.modes[id];
      if (!mode) {
        continue;
      }
      const fresh = emptyMode(mode.label, mode.costMultiplier);
      this.profile.modes[id] = fresh;
    }
    this.recentRoundIds = [];
    this.recentRoundIdSet.clear();
    this.persist();
    this.notify();
  }

  protected isMaxWin(winMultiplier: number, winCents: number): boolean {
    const cap = this.profile.maxWinMultiplier;
    if (cap !== null && winMultiplier >= cap) {
      return true;
    }
    const exposure = this.profile.maxExposureCents;
    return (
      exposure !== null &&
      Number.isFinite(winCents) &&
      winCents >= exposure
    );
  }

  protected toModeView(modeId: string): MathModeView {
    const mode = this.profile.modes[modeId];
    const stake = mode.stake;
    const pots: MathChartPot[] = [];
    let cumulativeWin = 0;

    const pushPot = (label: string, winSum: number): void => {
      cumulativeWin += winSum;
      pots.push({
        label,
        winSum,
        rtp: stake > 0 ? winSum / stake : 0,
        cumulative: stake > 0 ? cumulativeWin / stake : 0,
      });
    };

    mode.buckets.forEach((winSum, index) => {
      pushPot(
        mathBucketLabel(index, this.profile.maxWinMultiplier),
        winSum
      );
    });

    if (this.profile.maxWinMultiplier !== null) {
      pushPot('MAX', mode.maxBucket);
    }

    const featureIds = new Set<string>([
      ...Object.keys(this.profile.features),
      ...Object.keys(mode.triggers),
    ]);

    return {
      id: modeId,
      label: mode.label,
      rounds: mode.rounds,
      stake,
      rtp: stake > 0 ? (sum(mode.buckets) + mode.maxBucket) / stake : 0,
      hitRate: mode.rounds > 0 ? mode.winningRounds / mode.rounds : 0,
      zeroRate:
        mode.rounds > 0 ? (mode.rounds - mode.winningRounds) / mode.rounds : 0,
      breakEvenRate: breakEvenRate(mode),
      stdDev: standardDeviation(mode),
      observedMax: mode.observedMax,
      maxWinHits: mode.maxWinHits,
      pots,
      triggers: [...featureIds].map((id) => {
        const count = mode.triggers[id] ?? 0;
        return {
          id,
          label: this.profile.features[id] ?? id,
          count,
          rate: mode.rounds > 0 ? count / mode.rounds : 0,
        };
      }),
      manuals: (this.profile.metricOrder ?? []).map((id) => {
        const spec = this.profile.metricCatalog[id];
        const basis: MathMetricBasis = spec?.basis ?? 'wager';
        const perSpin = basis === 'spin';
        const count = perSpin
          ? (mode.spinMetrics?.[id] ?? 0)
          : (mode.metrics?.[id] ?? 0);
        const total = perSpin ? mode.metricSpins : mode.metricRounds;
        return {
          id,
          label: spec?.label ?? id,
          title: spec?.title ?? id,
          basis,
          count,
          total,
          rate: total > 0 ? count / total : 0,
        };
      }),
    };
  }

  protected hasSeenRound(roundId: string): boolean {
    return this.recentRoundIdSet.has(roundId);
  }

  protected rememberRound(roundId: string): void {
    this.recentRoundIds.push(roundId);
    this.recentRoundIdSet.add(roundId);
    while (this.recentRoundIds.length > dedupeLimit) {
      const expired = this.recentRoundIds.shift();
      if (expired) {
        this.recentRoundIdSet.delete(expired);
      }
    }
  }

  protected notify(): void {
    const view = this.getView();
    this.listeners.forEach((listener) => listener(view));
  }

  protected persist(): void {
    if (typeof localStorage === 'undefined') {
      return;
    }
    localStorage.setItem(this.storageKey(), JSON.stringify(this.profile));
  }

  protected onInitGame(data: { gameId?: string | number }): void {
    this.setInitGameId(data?.gameId);
  }

  /** Most specific key available. Always writable, so a refresh can read it back. */
  protected storageKey(): string {
    const url = this.urlGameId ? keyPart(this.urlGameId) : '';
    const init = this.initGameId ? keyPart(this.initGameId) : '';
    if (url && init) {
      return `${storagePrefix}:${url}:${init}`;
    }
    if (url) {
      return `${storagePrefix}:${url}`;
    }
    if (init) {
      return `${storagePrefix}:${init}`;
    }
    return legacyStorageKey;
  }

  /**
   * Profile for this game. Prefers the exact key, then any save for the same
   * URL variant, then the original unscoped save.
   */
  protected loadStored(): StoredProfile | null {
    const exact = this.read(this.storageKey());
    if (exact && profileRounds(exact) > 0) {
      return exact;
    }

    const sameVariant = this.bestVariantProfile();
    if (sameVariant && profileRounds(sameVariant) > 0) {
      return sameVariant;
    }

    if (!this.urlGameId) {
      const anyGame = this.bestProfileWithPrefix(storagePrefix);
      if (anyGame && profileRounds(anyGame) > 0) {
        return anyGame;
      }
    }

    return exact ?? sameVariant ?? this.read(legacyStorageKey);
  }

  protected bestVariantProfile(): StoredProfile | null {
    if (!this.urlGameId) {
      return null;
    }
    return this.bestProfileWithPrefix(`${storagePrefix}:${keyPart(this.urlGameId)}`);
  }

  protected bestProfileWithPrefix(variantPrefix: string): StoredProfile | null {
    if (typeof localStorage === 'undefined') {
      return null;
    }
    let best: StoredProfile | null = null;
    let bestRounds = -1;
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (
        !key ||
        key === legacyStorageKey ||
        (key !== variantPrefix && !key.startsWith(`${variantPrefix}:`))
      ) {
        continue;
      }
      const stored = this.read(key);
      const rounds = stored ? profileRounds(stored) : 0;
      if (stored && rounds > bestRounds) {
        best = stored;
        bestRounds = rounds;
      }
    }
    return best;
  }

  protected read(key: string): StoredProfile | null {
    if (typeof localStorage === 'undefined') {
      return null;
    }

    const raw = localStorage.getItem(key);
    if (!raw) {
      return null;
    }

    try {
      const parsed = JSON.parse(raw) as Partial<StoredProfile>;
      if (parsed.v !== 1 || !parsed.modes || !Array.isArray(parsed.modeOrder)) {
        return null;
      }

      const modes: Record<string, StoredMode> = {};
      for (const id of parsed.modeOrder) {
        const mode = parsed.modes[id];
        if (!mode) {
          continue;
        }
        modes[id] = normaliseMode(mode);
      }

      const modeOrder = parsed.modeOrder.filter((id) => modes[id]);
      return {
        v: 1,
        timeoutMs: positiveFinite(parsed.timeoutMs) ?? defaultTimeoutMs,
        poolTarget: nonNegativeInt(parsed.poolTarget),
        selectedModeId:
          parsed.selectedModeId === mathAllModesId ||
          modes[parsed.selectedModeId ?? '']
            ? (parsed.selectedModeId as string)
            : (modeOrder[0] ?? baseModeId),
        maxWinMultiplier: positiveFinite(parsed.maxWinMultiplier),
        maxExposureCents: positiveFinite(parsed.maxExposureCents),
        modeOrder,
        modes,
        features: parsed.features ?? {},
        metricOrder: Array.isArray(parsed.metricOrder) ? parsed.metricOrder : [],
        metricCatalog: parsed.metricCatalog ?? {},
      };
    } catch {
      return null;
    }
  }
}

function emptyProfile(): StoredProfile {
  return {
    v: 1,
    timeoutMs: defaultTimeoutMs,
    poolTarget: 0,
    selectedModeId: baseModeId,
    maxWinMultiplier: null,
    maxExposureCents: null,
    modeOrder: [],
    modes: {},
    features: {},
    metricOrder: [],
    metricCatalog: {},
  };
}

function emptyMode(label: string, costMultiplier: number): StoredMode {
  return {
    label,
    costMultiplier,
    rounds: 0,
    winningRounds: 0,
    breakEvenRounds: 0,
    momentRounds: 0,
    sumReturn: 0,
    sumReturnSquares: 0,
    stake: 0,
    buckets: Array.from({ length: MATH_BUCKET_COUNT }, () => 0),
    maxBucket: 0,
    maxWinHits: 0,
    observedMax: 0,
    triggers: {},
    metrics: {},
    spinMetrics: {},
    metricRounds: 0,
    metricSpins: 0,
  };
}

function normaliseMode(mode: StoredMode): StoredMode {
  const buckets = Array.from({ length: MATH_BUCKET_COUNT }, (_, index) => {
    const value = mode.buckets?.[index];
    return Number.isFinite(value) ? value : 0;
  });

  return {
    label: mode.label || 'mode',
    costMultiplier:
      Number.isFinite(mode.costMultiplier) && mode.costMultiplier > 0
        ? mode.costMultiplier
        : 1,
    rounds: finiteCount(mode.rounds),
    winningRounds: finiteCount(mode.winningRounds),
    ...normaliseMoments(mode),
    stake: Number.isFinite(mode.stake) ? mode.stake : 0,
    buckets,
    maxBucket: Number.isFinite(mode.maxBucket) ? mode.maxBucket : 0,
    maxWinHits: finiteCount(mode.maxWinHits),
    observedMax: Number.isFinite(mode.observedMax) ? mode.observedMax : 0,
    triggers: mode.triggers ?? {},
    metrics: normaliseCounts(mode.metrics),
    spinMetrics: normaliseCounts(mode.spinMetrics),
    // Profiles saved before these existed have no denominators, so their old
    // rounds are left out of the manual rates.
    metricRounds: finiteCount(mode.metricRounds),
    metricSpins: finiteCount(mode.metricSpins),
  };
}

function normaliseMoments(mode: StoredMode): {
  breakEvenRounds: number;
  momentRounds: number;
  sumReturn: number;
  sumReturnSquares: number;
} {
  const momentRounds = finiteCount(mode.momentRounds);
  const sumReturn = Number(mode.sumReturn);
  const sumReturnSquares = Number(mode.sumReturnSquares);
  if (
    momentRounds <= 0 ||
    !Number.isFinite(sumReturn) ||
    !Number.isFinite(sumReturnSquares)
  ) {
    return {
      breakEvenRounds: 0,
      momentRounds: 0,
      sumReturn: 0,
      sumReturnSquares: 0,
    };
  }

  return {
    breakEvenRounds: finiteCount(mode.breakEvenRounds),
    momentRounds,
    sumReturn,
    sumReturnSquares,
  };
}

function breakEvenRate(mode: StoredMode): number | null {
  if (mode.rounds === 0) {
    return 0;
  }
  if (mode.momentRounds <= 0) {
    return null;
  }
  return mode.breakEvenRounds / mode.momentRounds;
}

function standardDeviation(mode: StoredMode): number | null {
  if (mode.momentRounds <= 0) {
    return mode.rounds === 0 ? 0 : null;
  }

  const mean = mode.sumReturn / mode.momentRounds;
  const variance = mode.sumReturnSquares / mode.momentRounds - mean * mean;
  return Math.sqrt(Math.max(0, variance));
}

function nonNegativeInt(value: unknown): number {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) {
    return 0;
  }
  return Math.round(number);
}

function positiveFinite(value: unknown): number | null {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) {
    return null;
  }
  return number;
}

function normaliseCounts(
  counts: Record<string, number> | undefined
): Record<string, number> {
  const next: Record<string, number> = {};
  for (const [id, value] of Object.entries(counts ?? {})) {
    next[id] = finiteCount(value);
  }
  return next;
}

function finiteCount(value: unknown): number {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) {
    return 0;
  }
  return Math.round(number);
}

function round6(value: number): number {
  return Math.round(value * 1e6) / 1e6;
}

function profileRounds(profile: StoredProfile): number {
  return Object.values(profile.modes).reduce(
    (total, mode) => total + mode.rounds,
    0
  );
}

function readUrlGameId(): string {
  const own = queryGameId(window.location.search) || queryGameId(window.location.href);
  if (own) {
    return own;
  }
  try {
    return (
      queryGameId(window.parent.location.search) ||
      queryGameId(window.parent.location.href)
    );
  } catch {
    return '';
  }
}

function queryGameId(value: string): string {
  return new URLSearchParams(value).get(urlParamNames.gameId)?.trim() ?? '';
}

function keyPart(value: string): string {
  const cleaned = value.trim().replace(/[^a-zA-Z0-9._-]/g, '_');
  return cleaned || 'unknown';
}

function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}
