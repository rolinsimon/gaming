import {
  KumuAnimAdapterActivationStationsData,
  KumuAnimAdapterAnticipationData,
  KumuAnimAdapterFreeSpinsData,
  KumuAnimAdapterFreeSpinsTrailData,
  KumuAnimAdapterGambleChoiceData,
  KumuAnimAdapterMaxWinData,
  KumuAnimAdapterMultipliersData,
  KumuAnimAdapterRemoveRoyalsData,
  KumuAnimAdapterWinCeremonyShowData,
  KumuAnimAdapterWinCeremonyUpdateData,
  KumuAnimAdapterWinValueData,
} from '@kumu/components/animation-adapter/animation-adapter-interfaces';
import { BaseComponent } from '@kumu/components/base-component';
import { IBaseSymbolBehaviourProps } from '@kumu/components/reels/symbol/behaviours/base-symbol-behaviour';
import { KumuSymbolBehaviourName } from '@kumu/components/reels/symbol/symbol-props';
import {
  KumuGambleResponse,
  KumuWheelData,
} from '@kumu/services/comms/schema/response/kumu-wager-feature-schema';
import { KumuMultiplierSymbolPosition } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';

/**
 * The `AnimationAdapter` is a headless {@link BaseComponent}
 * that acts as a common middle-man API for triggering animation functions.
 *
 * This class should be completely rendering-system agnostic.
 * It contains a comprehensive set of async animations. By
 * default, the functions are blank. The game's rendering-system in
 * question should override this {@link BaseComponent}
 * and populate the {@link Promise}s with its own game-specific implementation
 *
 * Utilising {@link Promise}s, States can build the sequencing of different
 * feature animations, using this class
 */
export abstract class AbstractAnimationAdapter extends BaseComponent {
  /**
   * Trigger a symbol animation/behaviour
   *
   * @param position - The symbols positio on the reels
   * @param behaviourName - The name of the behaviour to execute
   * @param data - Any supporting data
   *
   * Used for highlight, remove, cascadeOut etc
   */
  public abstract symbolExecuteBehaviour<
    N extends KumuSymbolBehaviourName = KumuSymbolBehaviourName,
    T extends IBaseSymbolBehaviourProps = IBaseSymbolBehaviourProps,
  >(
    position: KumuMultiplierSymbolPosition,
    behaviourName: N,
    overrideProps?: T,
  ): Promise<void>;

  /**
   * GAME INTRO
   */
  public abstract sceneSkipGameIntro(): Promise<void>;
  public abstract sceneShowGameIntro(index?: number): Promise<void>;

  /**
   * FREE SPINS
   */
  public abstract freeSpinsAward(
    data: Partial<KumuAnimAdapterFreeSpinsData>,
  ): Promise<void>;

  public abstract freeSpinsEnd(
    data: Partial<KumuAnimAdapterFreeSpinsData>,
  ): Promise<void>;

  public abstract freeSpinsIntro(
    data: Partial<KumuAnimAdapterFreeSpinsData>,
  ): Promise<void>;

  public abstract freeSpinsExtra(
    data: Partial<KumuAnimAdapterFreeSpinsData>,
  ): Promise<void>;

  public abstract freeSpinsExit(
    data: Partial<KumuAnimAdapterFreeSpinsData>,
  ): Promise<void>;

  public abstract freeSpinsShowMeter(
    data: Partial<KumuAnimAdapterFreeSpinsData>,
  ): Promise<void>;

  public abstract sceneShowFreeSpinsTrail(
    data: KumuAnimAdapterFreeSpinsTrailData,
  ): Promise<void>;

  public abstract sceneClearFreeSpinsTrail(): Promise<void>;

  /**
   * ANTICIPATION
   */
  public abstract showAnticipation(
    data: KumuAnimAdapterAnticipationData,
  ): Promise<void>;

  /**
   * ACTIVATION STATIONS
   *
   * Game adapters own any scene consume that fires with the station
   * (jaw, lighting). Symbol motion stays on CASCADE_OUT / CASCADE_IN.
   */
  public abstract animateActivationStations(
    data: KumuAnimAdapterActivationStationsData,
  ): Promise<void>;

  /**
   * ROYAL REMOVALS
   */
  public abstract sceneRemoveRoyals(
    data: KumuAnimAdapterRemoveRoyalsData,
  ): Promise<void>;

  public abstract sceneClearRoyals(
    data: KumuAnimAdapterRemoveRoyalsData,
  ): Promise<void>;

  /**
   * MULTIPLIERS
   */
  public abstract sceneShowMultipliers(
    data: KumuAnimAdapterMultipliersData,
  ): Promise<void>;

  public abstract sceneApplyMultipliers(
    data: KumuAnimAdapterMultipliersData,
  ): Promise<void>;

  public abstract sceneClearMultipliers(
    data: KumuAnimAdapterMultipliersData,
  ): Promise<void>;

  /**
   * WIN VALUE
   */
  public abstract winValueShow(
    data: Partial<KumuAnimAdapterWinValueData>,
  ): Promise<void>;

  public abstract winValueUpdate(
    data: Partial<KumuAnimAdapterWinValueData>,
  ): Promise<void>;

  /**
   * WIN CEREMONY
   */
  public abstract winCeremonyShow(
    data: KumuAnimAdapterWinCeremonyShowData,
  ): Promise<void>;

  public abstract winCeremonyUpdate(
    data: KumuAnimAdapterWinCeremonyUpdateData,
  ): Promise<void>;

  public abstract sceneBeforeTransformation(
    data: KumuAnimAdapterWinCeremonyUpdateData,
  ): Promise<void>;

  public abstract sceneAfterTransformation(
    data: KumuAnimAdapterWinCeremonyUpdateData,
  ): Promise<void>;

  public abstract showWheel(data: KumuWheelData): Promise<void>;

  public abstract showGamble(data: KumuGambleResponse): Promise<void>;

  public abstract showGambleChoice(
    data: KumuAnimAdapterGambleChoiceData,
  ): Promise<void>;

  public abstract showMaxWin(
    data: Partial<KumuAnimAdapterMaxWinData>,
  ): Promise<void>;
}
