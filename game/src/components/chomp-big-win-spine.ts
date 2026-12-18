import {
  AABBRectangleBoundsProvider,
  Bone,
  Physics,
  Skin,
  Spine,
} from '@esotericsoftware/spine-pixi-v8';
import gsap from 'gsap';
import { Container, Graphics, Text, TextStyleOptions } from 'pixi.js';

import { ChompCoinShower } from '@game/components/chomp-coin-shower';
import { AlohaCanvas } from '@kumu/core-enums';
import { applyResponsiveLayout } from '@kumu/global/responsive-layout';
import { registry } from '@kumu/registry/registry';
import { AssetService } from '@kumu/services/assets/asset-service';
import { CanvasService } from '@kumu/services/canvas/canvas-service';
import { CoreLayer, LayerService } from '@kumu/services/layer/layer-service';
import { LocalisationService } from '@kumu/services/localisation/localisation-service';
import { promiseDelay } from '@kumu/utils';

export const bigWinSkeletonAlias = 'big-win-data';
export const bigWinAtlasAlias = 'big-win-atlas';
export const bigWinTextureAlias = 'big-win-png';

/** Tier art in the skeleton, lowest first. A tier-up only cleans up the tier directly before it. */
export const BIG_WIN_SPINE_TIERS = [
  'big',
  'super',
  'mega',
  'ultra',
  'aloha',
  'max',
] as const;

export type BigWinSpineTier = (typeof BIG_WIN_SPINE_TIERS)[number];

/** The tier title slams into place here, in every intro and tier-up. */
const TITLE_SLAM_SECONDS = 0.42;
const BOARD_LANDED_SECONDS = 1.08;
/** The intro's board translate ends here, back on the setup pose. */
const BOARD_SETTLED_SECONDS = 1.32;
const OUTRO_SECONDS = 0.7;
/**
 * Largest the amount may be, in skeleton units. Width follows the `number_box`
 * slot (1255 wide); height may run past the slot (170) into the board frame
 * (338), as Text height includes line spacing and stroke above the glyphs.
 */
// const AMOUNT_MAX_SIZE = { width: 2400, height: 500 };
/** Lifts the glyphs to the centre of the frame opening, below the tiki mask. */
const AMOUNT_OFFSET_Y = -12;
const DIM_ALPHA = 0.6;
const DIM_FADE_SECONDS = 0.3;
const AMOUNT_FADE_SECONDS = 0.2;

const MIX_TO_IDLE = 0.4;
const MIX_TO_TIER_UP = 0.1;
const MIX_TO_OUTRO = 0.15;

const AMOUNT_STYLE: TextStyleOptions = {
  fontFamily: 'crashalike',
  fontSize: 280,
  fill: '#fff4d2',
  stroke: { color: '#3b2412', width: 18, join: 'round' },
  dropShadow: {
    color: '#000000',
    alpha: 0.55,
    angle: Math.PI / 2,
    blur: 6,
    distance: 6,
  },
  align: 'center',
};

interface layerProps {
  textDimension: { width: number; height: number };
  textSize: number;
}
const textProps: { portrait: layerProps; landscape: layerProps } = {
  landscape: {
    textDimension: { width: 800, height: 200 },
    textSize: 250,
  },
  portrait: {
    textDimension: { width: 1600, height: 350 },
    textSize: 450,
  },
};

const introOf = (tier: BigWinSpineTier): string =>
  tier === 'big' ? 'intro' : `intro_${tier}`;
const idleOf = (tier: BigWinSpineTier): string => `idle_${tier}`;
const outroOf = (tier: BigWinSpineTier): string => `outro_${tier}`;

/**
 * Big win board: intro, one tier-up per threshold, outro. The amount is a
 * Pixi Text on the `number` bone, so it rides the board's slam and punch.
 * The setup pose is empty; the dim behind it is drawn here.
 *
 * The amount can also show on its own, with no board, for normal wins. It
 * then sits where the board's number lands, so a big win can bring the board
 * in around a countup that is already running.
 */
export class ChompBigWinSpine {
  private readonly spine: Spine;
  private readonly dim: Graphics;
  private readonly amount: Text;
  private readonly numberBone: Bone | null;
  private readonly numberRest = { x: 0, y: 0 };
  private tierIndex = 0;
  private releaseCall: gsap.core.Tween | undefined;
  private shower: ChompCoinShower | undefined;
  private burstCall: gsap.core.Tween | undefined;
  private readonly onResize = (): void => this.fitDim();

  constructor() {
    this.spine = registry
      .getService(AssetService)
      .createSpine(bigWinSkeletonAlias, bigWinAtlasAlias);
    this.spine.zIndex = 100;
    const localisationService = registry.getService(LocalisationService);
    const hasSkinForLanguage: boolean = this.spine.skeleton.data.skins.some(
      (skin: Skin) => {
        return skin.name === localisationService.language;
      },
    );

    this.spine.skeleton.setSkin(
      hasSkinForLanguage ? localisationService.language : 'en',
    );

    this.spine.label = 'big-win';
    this.dim = new Graphics({ label: 'big-win-dim' });
    this.dim.eventMode = 'none';
    this.dim.alpha = 0;
    this.amount = new Text({
      label: 'big-win-amount',
      text: '',
      anchor: 0.5,
      style: AMOUNT_STYLE,
    });
    this.amount.alpha = 0;
    this.numberBone = this.spine.skeleton.findBone('number');
    this.spine.skeleton.updateWorldTransform(Physics.pose);
    if (this.numberBone) {
      this.numberRest.x = this.numberBone.appliedPose.worldX;
      this.numberRest.y = this.numberBone.appliedPose.worldY;
    }
    this.configureMixes();
    this.placeOnStage();
    this.attachAmount();
    const mediaOrientation = window.matchMedia('(orientation: portrait)');
    mediaOrientation.addEventListener(
      'change',
      (event: MediaQueryListEvent) => {
        this.refreshTextOrientation(event.matches);
      },
    );
  }

  public refreshTextOrientation(isPortrait?: boolean) {
    if (!this.amount || this.amount.style === null) {
      return;
    }
    if (isPortrait === undefined) {
      isPortrait = window.matchMedia('(orientation: portrait)').matches;
    }
    const props = isPortrait ? textProps.portrait : textProps.landscape;
    this.fitTextToArea(this.amount, props.textDimension, props.textSize);
  }

  public get tier(): BigWinSpineTier {
    return BIG_WIN_SPINE_TIERS[this.tierIndex];
  }

  /** Fades the amount in without the board. */
  public showAmount(duration: number = AMOUNT_FADE_SECONDS): Promise<void> {
    return this.fadeAmount(1, duration);
  }

  public hideAmount(duration: number = AMOUNT_FADE_SECONDS): Promise<void> {
    return this.fadeAmount(0, duration);
  }

  /**
   * Resolves when the board has landed, so the countup starts on a visible
   * board. An amount already showing stays where it is while the board slams
   * in, then rides the board once it settles.
   */
  public async intro(): Promise<void> {
    if (this.amount.alpha > 0) {
      this.holdAmountUntilSettled();
    } else {
      gsap.to(this.amount, {
        alpha: 1,
        duration: AMOUNT_FADE_SECONDS,
        delay: BOARD_LANDED_SECONDS - AMOUNT_FADE_SECONDS,
      });
    }
    this.spine.state.setAnimation(0, introOf('big'), false);
    this.spine.state.addAnimation(0, idleOf('big'), true, 0);
    gsap.to(this.dim, { alpha: DIM_ALPHA, duration: DIM_FADE_SECONDS });
    this.shower ??= new ChompCoinShower(this.spine.parent, () =>
      this.boardCentre(),
    );
    this.burstOnSlam(this.tierIndex);
    await promiseDelay(BOARD_LANDED_SECONDS);
  }

  public setTier(index: number): void {
    const target = Math.min(index, BIG_WIN_SPINE_TIERS.length - 1);
    if (target <= this.tierIndex) {
      return;
    }
    const tier = BIG_WIN_SPINE_TIERS[target];
    const isNextTier = target === this.tierIndex + 1;
    this.tierIndex = target;
    this.spine.state.setAnimation(0, isNextTier ? tier : introOf(tier), false);
    this.spine.state.addAnimation(0, idleOf(tier), true, 0);
    this.burstOnSlam(target);
  }

  public setAmount(text: string): void {
    this.amount.text = text;
    this.amount.scale.set(1);

    this.refreshTextOrientation();
  }

  public async outro(): Promise<void> {
    this.burstCall?.kill();
    this.shower?.stop();
    this.shower = undefined;
    this.spine.state.setAnimation(0, outroOf(this.tier), false);
    gsap.to(this.amount, { alpha: 0, duration: AMOUNT_FADE_SECONDS });
    gsap.to(this.dim, { alpha: 0, duration: OUTRO_SECONDS });
    await promiseDelay(OUTRO_SECONDS);
    this.destroy();
  }

  public destroy(): void {
    registry
      .getService(CanvasService)
      .removeResizeListener(AlohaCanvas.canvasGame, this.onResize);
    this.releaseCall?.kill();
    this.burstCall?.kill();
    this.shower?.destroy();
    this.shower = undefined;
    this.spine.afterUpdateWorldTransforms = () => {};
    gsap.killTweensOf(this.dim);
    gsap.killTweensOf(this.amount);
    this.spine.state.clearTracks();
    this.spine.removeSlotObjects();
    this.amount.destroy();
    this.dim.destroy();
    this.spine.destroy();
  }

  private configureMixes(): void {
    const data = this.spine.state.data;
    BIG_WIN_SPINE_TIERS.forEach((tier, index) => {
      const entries = index === 0 ? [introOf(tier)] : [introOf(tier), tier];
      const idle = idleOf(tier);
      entries.forEach((entry) => data.setMix(entry, idle, MIX_TO_IDLE));
      [...entries, idle].forEach((from) => {
        data.setMix(from, outroOf(tier), MIX_TO_OUTRO);
        BIG_WIN_SPINE_TIERS.slice(index + 1).forEach((higher, offset) => {
          const to = offset === 0 ? higher : introOf(higher);
          data.setMix(from, to, offset === 0 ? MIX_TO_TIER_UP : MIX_TO_OUTRO);
        });
      });
    });
  }

  private fadeAmount(alpha: number, duration: number): Promise<void> {
    gsap.killTweensOf(this.amount);
    return new Promise((resolve) => {
      gsap.to(this.amount, {
        alpha,
        duration,
        onComplete: resolve,
        onInterrupt: resolve,
      });
    });
  }

  /** Cancels the `number` bone's movement so the amount stays put on screen. */
  private holdAmountUntilSettled(): void {
    const bone = this.numberBone;
    if (!bone) {
      return;
    }
    this.spine.afterUpdateWorldTransforms = () => {
      this.amount.position.set(
        this.numberRest.x - bone.appliedPose.worldX,
        AMOUNT_OFFSET_Y + this.numberRest.y - bone.appliedPose.worldY,
      );
    };
    this.releaseCall?.kill();
    this.releaseCall = gsap.delayedCall(BOARD_SETTLED_SECONDS, () => {
      this.spine.afterUpdateWorldTransforms = () => {};
      this.amount.position.set(0, AMOUNT_OFFSET_Y);
      this.releaseCall = undefined;
    });
  }

  private attachAmount(): void {
    // The slot object's alpha is driven by the slot every frame; fade the child instead.
    const holder = new Container({ label: 'big-win-amount-holder' });
    this.amount.y = AMOUNT_OFFSET_Y;
    holder.addChild(this.amount);
    this.spine.addSlotObject('number', holder, {
      followAttachmentTimeline: false,
    });
  }

  private placeOnStage(): void {
    const layer = registry.getService(LayerService).getLayer(CoreLayer.WIN_UI);
    const { x, y, width, height } = this.spine.skeleton.data;
    const area = { x, y: -(y + height), width, height };
    this.spine.boundsProvider = new AABBRectangleBoundsProvider(
      area.x,
      area.y,
      area.width,
      area.height,
    );
    layer.addChild(this.dim);
    layer.addChild(this.spine);
    applyResponsiveLayout(this.spine, {
      bounds: {
        landscape: area,
        portrait: area,
      },
    });
    this.fitDim();
    registry
      .getService(CanvasService)
      .addResizeListener(AlohaCanvas.canvasGame, this.onResize);
  }

  /** A newer tier replaces the animation before an earlier slam, so its burst is dropped. */
  private burstOnSlam(tier: number): void {
    this.burstCall?.kill();
    this.burstCall = gsap.delayedCall(TITLE_SLAM_SECONDS, () => {
      this.burstCall = undefined;
      this.shower?.burst(tier);
    });
  }

  /** Centre of the board area, in the layer's space. */
  private boardCentre(): { x: number; y: number } {
    const { x, y, width, height } = this.spine.skeleton.data;
    const centre = this.spine.toGlobal({
      x: x + width / 2,
      y: -(y + height) + height / 2,
    });
    return this.spine.parent.toLocal(centre);
  }

  /** Cover the canvas in the layer's space, including the area outside the design frame. */
  private fitDim(): void {
    const layer = this.dim.parent;
    if (!layer) {
      return;
    }
    const size = registry
      .getService(CanvasService)
      .getSize(AlohaCanvas.canvasGame);
    const topLeft = layer.toLocal({ x: 0, y: 0 });
    const bottomRight = layer.toLocal({ x: size.width, y: size.height });
    this.dim
      .clear()
      .rect(
        topLeft.x,
        topLeft.y,
        bottomRight.x - topLeft.x,
        bottomRight.y - topLeft.y,
      )
      .fill(0x000000);
  }

  public fitTextToArea(
    textObj: Text,
    area: {
      width: number;
      height: number;
    },
    baseFontSize: number = 50,
  ): number {
    textObj.style.wordWrapWidth = area.width;
    textObj.style.fontSize = baseFontSize;
    if (textObj.width > area.width || textObj.height > area.height) {
      return this.fitTextToArea(textObj, area, --baseFontSize);
    }

    return baseFontSize;
  }
}
