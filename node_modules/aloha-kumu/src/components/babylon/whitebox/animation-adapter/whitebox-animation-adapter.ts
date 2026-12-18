import gsap from 'gsap';

import { Mesh } from '@babylonjs/core/Meshes/mesh';

import {
  KumuActivationStationData,
  KumuAnimAdapterActivationStationsData,
  KumuAnimAdapterAnticipationData,
  KumuAnimAdapterFreeSpinsData,
  KumuAnimAdapterMaxWinData,
  KumuAnimAdapterMultipliersData,
  KumuAnimAdapterRemoveRoyalsData,
  KumuAnimAdapterWinValueData,
} from '@kumu/components/animation-adapter/animation-adapter-interfaces';
import { DefaultAnimationAdapter } from '@kumu/components/animation-adapter/default-animation-adapter';
import { WhiteboxSymbolGrid } from '@kumu/components/babylon/whitebox/elements/whitebox-symbol-grid';
import { WhiteboxWinCeremony } from '@kumu/components/babylon/whitebox/elements/whitebox-win-ceremony';
import { WhiteboxWinValue } from '@kumu/components/babylon/whitebox/elements/whitebox-win-value';
import { ReelsComponent } from '@kumu/components/reels/reels-component';
import { IBaseSymbolBehaviourProps } from '@kumu/components/reels/symbol/behaviours/base-symbol-behaviour';
import {
  KumuSymbolBehaviour,
  KumuSymbolBehaviourName,
} from '@kumu/components/reels/symbol/symbol-props';
import { registry } from '@kumu/registry/registry';
import {
  KumuMultiplierSymbolPosition,
  KumuSymbolPosition,
} from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { ReelStateAnimationKeys } from '@kumu/services/services-enums';
import { Log } from '@kumu/utils';

type BehaviourDurationType = 'highlight' | 'out' | 'in' | 'transform';

const BEHAVIOUR_DURATION: Record<
  BehaviourDurationType,
  Record<ReelStateAnimationKeys, number>
> = {
  highlight: {
    [ReelStateAnimationKeys.default]: 0.6,
    [ReelStateAnimationKeys.skip]: 0.3,
    [ReelStateAnimationKeys.turbo]: 0.3,
    [ReelStateAnimationKeys.superTurbo]: 0.1,
  },
  out: {
    [ReelStateAnimationKeys.default]: 0.3,
    [ReelStateAnimationKeys.skip]: 0.2,
    [ReelStateAnimationKeys.turbo]: 0.2,
    [ReelStateAnimationKeys.superTurbo]: 0.1,
  },
  in: {
    [ReelStateAnimationKeys.default]: 0.08,
    [ReelStateAnimationKeys.skip]: 0.05,
    [ReelStateAnimationKeys.turbo]: 0.05,
    [ReelStateAnimationKeys.superTurbo]: 0.04,
  },
  transform: {
    [ReelStateAnimationKeys.default]: 0.6,
    [ReelStateAnimationKeys.skip]: 0.08,
    [ReelStateAnimationKeys.turbo]: 0.08,
    [ReelStateAnimationKeys.superTurbo]: 0.06,
  },
};

/**
 * Whitebox door for all Tiki Chomp presentation (FEATURE_READY A11, TODO §9).
 * Kumu states call the public methods; each one delegates to a protected
 * function so Milestone B (GDD p9) can replace the tween/mesh body without
 * touching the state graph.
 *
 * GDD p7–p8 order of a spin: drop → assess → pay → CHOMP (mouth close) →
 * increment Multiplier Trail → belt cascade into the vacated station
 * (mouth still closed) → mouth open → respin.
 */
export class WhiteBoxProtoAnimationAdapter extends DefaultAnimationAdapter {
  protected reelsComponent: ReelsComponent;
  /**
   * Bind whitebox tile CASCADE_IN and Free Spins Trail updates.
   * Trail lights only from `S` on the main 3×3 (A8.3 / A11.7b / GDD p5),
   * as each standard reel stops or a cascade finishes — not from
   * `collectMeter.awarded` and not from the Free Spins Meter UI.
   */
  public init(): void {
    super.init();
    this.reelsComponent = registry.getComponent(ReelsComponent);
    WhiteboxSymbolGrid.cascadeInHandler = (uid) => {
      void this.animateCascadeInByUid(uid);
    };
  }

  /**
   * Tile behaviours for the CHOMP loop (A11.1, GDD steps 2 / 4 / 8).
   * HIGHLIGHT = win assessment pulse on a paying cell.
   * CASCADE_OUT / REMOVE = Tiki consumes that tile. The caller must omit
   * Free Spins symbols; they stay and tumble with `reels.cascadeSymbols`.
   * CASCADE_IN = next-drop tile appearing after the eat.
   * Other behaviours stay log-only until a protected function exists.
   */
  public async symbolExecuteBehaviour<
    N extends KumuSymbolBehaviourName = KumuSymbolBehaviourName,
    T extends IBaseSymbolBehaviourProps = IBaseSymbolBehaviourProps,
  >(
    position: KumuMultiplierSymbolPosition,
    behaviourName: N,
    overrideProps?: T,
  ): Promise<void> {
    void overrideProps;
    const tile = this.resolveTile(position.position);
    if (!tile) {
      return;
    }

    switch (behaviourName) {
      case KumuSymbolBehaviour.HIGHLIGHT:
        await this.highlightTile(tile);
        return;
      case KumuSymbolBehaviour.CASCADE_OUT:
      case KumuSymbolBehaviour.REMOVE:
        await this.cascadeOutTile(position.position, tile);
        return;
      case KumuSymbolBehaviour.CASCADE_IN:
        await this.animateCascadeInByUid(
          this.resolveUid(position.position, tile),
        );
        return;
      case KumuSymbolBehaviour.TRANSFORM:
        await this.transformSymbolInByUid(position, tile);
        return;
      default:
        Log.i(
          `[WhiteBoxProtoAnimationAdapter] '${behaviourName}' not handled`,
          position,
        );
    }
  }

  /**
   * Whitebox scale-in for a tile entering the window (A11.1 / GDD step 8).
   * Framework remaps leftover `S` to the highest indices of the next grid;
   * this only presents the mesh that just became visible.
   */
  public async animateCascadeInByUid(uid?: number): Promise<void> {
    if (uid === undefined) {
      return;
    }
    const tile = WhiteboxSymbolGrid.getTileByUid(uid);
    if (!tile) {
      return;
    }
    const duration = this.durationFor('in');
    gsap.killTweensOf(tile.scaling);
    gsap.killTweensOf(tile.rotation);
    tile.scaling.setAll(0);
    tile.rotation.set(0, 0, 0);
    await this.tweenTo(tile.scaling, {
      x: 1,
      y: 1,
      z: 1,
      duration,
      ease: 'power2.out',
    });
  }

  public async transformSymbolInByUid(
    position: KumuMultiplierSymbolPosition,
    tile: Mesh,
  ): Promise<void> {
    const uid = this.resolveUid(position.position, tile);
    if (uid === undefined) {
      return;
    }
    const duration = this.durationFor('transform') / 2;
    await this.tweenTo(tile.rotation, {
      y: Math.PI,
      duration,
      ease: 'none',
    });
    const symbolIdTo = position.activationStations[0].symbolId;

    this.transformTileSymbol(tile, symbolIdTo, position.position);

    await this.tweenTo(tile.rotation, {
      y: Math.PI * 2,
      duration,
      ease: 'none',
    });
    await new Promise((resolve) => gsap.delayedCall(duration / 2, resolve));
  }

  protected async transformTileSymbol(
    tile: Mesh,
    symbolIdTo: string,
    position: KumuSymbolPosition,
  ) {
    WhiteboxSymbolGrid.setProtoSymbolBoxId(tile, symbolIdTo);
    const symbol = this.reelsComponent
      .getReel(position.reelType, position.reelIndex)
      .getSymbol(position.symbolIndex);
    symbol.setId(symbolIdTo);
  }

  public async showAnticipation(
    data: KumuAnimAdapterAnticipationData,
  ): Promise<void> {
    await this.playReelAnticipation(data);
  }

  public async winValueShow(
    data: Partial<KumuAnimAdapterWinValueData>,
  ): Promise<void> {
    await this.playWinValue(data);
  }

  /**
   * Tick the mouth payout as the drop total counts up (A11.9, GDD step 3).
   */
  public async winValueUpdate(
    data: Partial<KumuAnimAdapterWinValueData>,
  ): Promise<void> {
    await this.playWinValue(data);
  }

  public async sceneShowGameIntro(): Promise<void> {
    await WhiteboxWinCeremony.showBoardTutorial();
  }

  public async sceneSkipGameIntro(): Promise<void> {
    await WhiteboxWinCeremony.hideBoardTutorial();
  }

  public async freeSpinsAward(
    data: Partial<KumuAnimAdapterFreeSpinsData>,
  ): Promise<void> {
    await WhiteboxWinCeremony.showBoardFreeSpins(
      data.awarded,
      data.featureName,
    );
  }

  public async freeSpinsEnd(
    data: Partial<KumuAnimAdapterFreeSpinsData>,
  ): Promise<void> {
    await WhiteboxWinCeremony.showBoardWinSummary(data.awarded, data.totalWin);
  }

  public async freeSpinsExtra(
    data: Partial<KumuAnimAdapterFreeSpinsData>,
  ): Promise<void> {
    await WhiteboxWinCeremony.showBoardFreeSpinsExtra(data.awarded);
  }

  public async showMaxWin(
    data: Partial<KumuAnimAdapterMaxWinData>,
  ): Promise<void> {
    await this.playMaxWinCap(data);
  }

  /**
   * Free Spins Meter: the collected/required UI text (e.g. 3/10), not the
   * necklace (A8.3 / A11.7, GDD p5). Show on collect; hide when FS ends.
   * Idle already calls this for UI — do not drive trail lights from here.
   */
  public async freeSpinsShowMeter(
    data: Partial<KumuAnimAdapterFreeSpinsData>,
  ): Promise<void> {
    await this.playFreeSpinsMeter(data);
  }

  /**
   * Consume the fired BoosterBelt cell into the mouth (A11.4, GDD p1 / p5).
   * Fires only when this drop has a 3×3 win (or Black Hole collect).
   * The vacated station then refills with the 3×3 via `cascadeSymbols`
   * (A11.3 / A7.6 / GDD step 6) — no second cascade hook.
   */
  protected async playActivationStation(
    station: KumuActivationStationData,
  ): Promise<void> {
    const tile = WhiteboxSymbolGrid.getTile(station.position);
    if (!tile) {
      return;
    }
    const uid = (tile.metadata as { uid?: number } | undefined)?.uid;
    if (uid !== undefined) {
      WhiteboxSymbolGrid.markPendingCascadeIn(uid);
    }
  }

  protected async playMaxWinCap(
    data: Partial<KumuAnimAdapterMaxWinData>,
  ): Promise<void> {
    await WhiteboxWinCeremony.showBoardMaxWinSummary(data.amount ?? '5000x');
  }

  protected shouldSnapOverlay(): boolean {
    const mode =
      this.spinBehavior?.reelStateAnimationMode() ??
      ReelStateAnimationKeys.default;
    return mode !== ReelStateAnimationKeys.default;
  }

  /**
   * Mouth drop-total text (A11.9, GDD step 3). Hide when `show` is false.
   * Ceremony / 5000× cap stay on `playWinCeremony` / `playMaxWinCap`.
   */
  protected async playWinValue(
    data: Partial<KumuAnimAdapterWinValueData>,
  ): Promise<void> {
    if (data.show === false) {
      WhiteboxWinValue.hide();
      return;
    }
    WhiteboxWinValue.show(data.amountTo ?? data.amountFrom ?? 0);
    await new Promise((resolve) => gsap.delayedCall(2, resolve));
  }
  /**
   * Win-assessment pulse on one paying cell (A11.1, GDD step 2).
   * 9-line presentation; belt cells are never line winners.
   */
  protected highlightTile(tile: Mesh): Promise<void> {
    const duration = this.durationFor('highlight') / 2;
    gsap.killTweensOf(tile.scaling);
    gsap.killTweensOf(tile.rotation);
    tile.scaling.set(1, 1, 1);
    return this.tweenTo(tile.scaling, {
      x: 1.3,
      y: 1.3,
      z: 1.15,
      duration,
      yoyo: true,
      repeat: 1,
      ease: 'power1.inOut',
    });
  }

  /**
   * CHOMP consume of one non-FS tile (A11.1, GDD step 4 / A5.3).
   * Any line win clears the rest of the 3×3; `S` is omitted by the state
   * so it remains and tumbles. After the eat the uid waits for CASCADE_IN.
   */
  protected async cascadeOutTile(
    position: KumuSymbolPosition,
    tile: Mesh,
  ): Promise<void> {
    const uid = this.resolveUid(position, tile);
    const duration = this.durationFor('out');
    gsap.killTweensOf(tile.scaling);
    gsap.killTweensOf(tile.rotation);
    await Promise.all([
      this.tweenTo(tile.scaling, {
        x: 0,
        y: 0,
        z: 0,
        duration,
        ease: 'power2.in',
      }),
      this.tweenTo(tile.rotation, {
        y: Math.PI,
        duration,
        ease: 'none',
      }),
    ]);
    if (uid !== undefined) {
      WhiteboxSymbolGrid.markPendingCascadeIn(uid);
    }
  }

  /**
   * Resolve the whitebox mesh for a Kumu reel cell.
   */
  protected resolveTile(position: KumuSymbolPosition): Mesh | undefined {
    const slotted = WhiteboxSymbolGrid.getTile(position);
    if (slotted) {
      return slotted;
    }
    try {
      const symbol = registry
        .getComponent(ReelsComponent)
        .getReel(position.reelType, position.reelIndex)
        .getSymbol(position.symbolIndex);
      return WhiteboxSymbolGrid.getTileByUid(symbol.uid);
    } catch {
      return undefined;
    }
  }

  /**
   * Resolve the reel-symbol uid for a Kumu cell so CASCADE_IN can find
   * the same whitebox tile after CHOMP recycles it.
   */
  protected resolveUid(
    position: KumuSymbolPosition,
    tile: Mesh,
  ): number | undefined {
    const uid = (tile.metadata as { uid?: number } | undefined)?.uid;
    if (uid !== undefined) {
      return uid;
    }
    try {
      return registry
        .getComponent(ReelsComponent)
        .getReel(position.reelType, position.reelIndex)
        .getSymbol(position.symbolIndex).uid;
    } catch {
      return undefined;
    }
  }

  /**
   * Highlight / CHOMP-out / cascade-in duration for the current spin speed.
   */
  protected durationFor(kind: BehaviourDurationType): number {
    const mode =
      this.spinBehavior?.reelStateAnimationMode() ??
      ReelStateAnimationKeys.default;
    return BEHAVIOUR_DURATION[kind][mode];
  }

  /**
   * Promise wrapper around a GSAP tween so protected beats stay async.
   * Production art replaces the tween body, not this helper.
   */
  protected tweenTo(
    target: { x: number; y: number; z: number },
    vars: gsap.TweenVars,
  ): Promise<void> {
    return new Promise((resolve) => {
      gsap.to(target, { ...vars, onComplete: resolve });
    });
  }
  /* eslint-disable */
  public async animateActivationStations(
    data: KumuAnimAdapterActivationStationsData,
  ): Promise<void> {}

  public async sceneRemoveRoyals(
    data: KumuAnimAdapterRemoveRoyalsData,
  ): Promise<void> {}

  public async sceneClearRoyals(): Promise<void> {}

  public async sceneShowMultipliers(
    data: KumuAnimAdapterMultipliersData,
  ): Promise<void> {}

  public async sceneApplyMultipliers(
    data: KumuAnimAdapterMultipliersData,
  ): Promise<void> {}

  public async sceneClearMultipliers(): Promise<void> {}

  /**
   * Free Spins Meter door (A11.7). Intended: show/hide the collected /
   * required UI text and hide it when the bonus ends. Whitebox is a no-op
   * because Kumu Idle already drives that UI. Do not light the necklace.
   */
  protected async playFreeSpinsMeter(
    data: Partial<KumuAnimAdapterFreeSpinsData>,
  ): Promise<void> {}

  /**
   * Show or hide a reel outline flash (A11.11).
   * GDD p8: belt spin-in on each new wager. Also FS / chilli / wheel tease.
   */
  protected async playReelAnticipation(
    data: KumuAnimAdapterAnticipationData,
  ): Promise<void> {}
}
