import {
  AABBRectangleBoundsProvider,
  Spine,
} from '@esotericsoftware/spine-pixi-v8';
import gsap from 'gsap';
import { Graphics, Text } from 'pixi.js';

import { PopupDefaultContent } from '@kumu/components/html/popup/popup-default-content';
import { IKumuPopupContentProps } from '@kumu/components/html/popup/popup-interfaces';
import { AlohaCanvas } from '@kumu/core-enums';
import { applyResponsiveLayout } from '@kumu/global/responsive-layout';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import { registry } from '@kumu/registry/registry';
import { AssetService } from '@kumu/services/assets/asset-service';
import { CanvasService } from '@kumu/services/canvas/canvas-service';
import { EventsService } from '@kumu/services/events/events-service';
import { i18nService } from '@kumu/services/i18n/i18n-service';
import { CoreLayer, LayerService } from '@kumu/services/layer/layer-service';
import { AudioEvent, IncomingVendorEvent } from '@kumu/services/services-enums';

export const fsAwardSkeletonAlias = 'fs-award-data';
export const fsAwardAtlasAlias = 'fs-award-atlas';
export const fsAwardTextureAlias = 'fs-award-png';

export type ChompFsSpineMode = 'award' | 'retrigger' | 'summary' | 'maxWin';

export interface IChompFsSpinePopupProps extends IKumuPopupContentProps {
  mode: ChompFsSpineMode;
  featureName?: string;
  awarded?: number;
  totalWin?: string;
}

const TEXT_SLOTS = [
  'text_title',
  'text_youwon',
  'text_count',
  'text_freespins',
  'text_press',
] as const;

type TextSlot = (typeof TEXT_SLOTS)[number];

const DIM_ALPHA = 0.45;
const DIM_FADE_SECONDS = 0.3;

/**
 * Spine board for the free-spins award, retrigger, summary, and max win.
 * Award and summary are the registered popup classes. Retrigger and max win
 * show the same board with different copy.
 */
export class ChompFsSpinePopup extends PopupDefaultContent {
  constructor(propsOrId?: DeepPartial<IChompFsSpinePopupProps> | string) {
    super(typeof propsOrId === 'string' ? undefined : propsOrId);
  }

  public async show(
    onHideCallback: () => void = () => {},
    props?: DeepPartial<IChompFsSpinePopupProps>,
  ): Promise<void> {
    this.onHideCallback = onHideCallback;
    const board = new FsAwardBoard(props);
    await board.play();
    this.onHideCallback();
  }
}

class FsAwardBoard {
  private readonly spine: Spine;
  private readonly dim: Graphics;
  private readonly slots: Record<TextSlot, Text>;
  private readonly mode: ChompFsSpineMode;
  private continueArmed = false;
  private finished = false;
  private resolvePlay: (() => void) | undefined;
  private readonly onResize = (): void => this.fitDim();
  private readonly onContinueClick = (): void => this.playOut();

  constructor(props: DeepPartial<IChompFsSpinePopupProps> | undefined) {
    const assets = registry.getService(AssetService);
    this.mode = props?.mode ?? 'award';
    this.spine = assets.createSpine(fsAwardSkeletonAlias, fsAwardAtlasAlias);
    this.spine.label = 'fs-award';
    this.dim = new Graphics({ label: 'fs-award-dim' });
    this.dim.eventMode = 'none';
    this.dim.alpha = 0;
    this.placeOnStage();
    this.slots = this.attachText();
    this.fillSlots(props);
    this.spine.state.addListener({
      complete: (entry) => {
        const name = entry.animation?.name;
        if (name === 'in') {
          this.armContinue();
        }
        if (name === 'out') {
          this.finish();
        }
      },
    });
  }

  public play(): Promise<void> {
    if (this.mode === 'summary') {
      registry
        .getService(EventsService)
        .router.emit(
          AudioEvent.onAnimationPlayed,
          'showFsBoardWinSummaryEvent',
        );
    }
    const played = new Promise<void>((resolve) => {
      this.resolvePlay = resolve;
    });
    this.spine.state.setAnimation(0, 'in', false);
    this.spine.state.addAnimation(0, 'idle', true, 0);
    return played;
  }

  private attachText(): Record<TextSlot, Text> {
    const slots = {} as Record<TextSlot, Text>;
    for (const name of TEXT_SLOTS) {
      const text = new Text({
        text: '',
        style: {
          fontFamily: 'crashalike',
          fontSize: fontSizeFor(name),
          fill: '#fff4d2',
          stroke: '#3b2412',
          align: 'center',
          wordWrap: true,
          wordWrapWidth: 520,
        },
      });
      text.anchor.set(0.5);
      this.spine.addSlotObject(name, text, {
        followAttachmentTimeline: false,
      });
      slots[name] = text;
    }
    return slots;
  }

  private fillSlots(
    props: DeepPartial<IChompFsSpinePopupProps> | undefined,
  ): void {
    const i18n = registry.getService(i18nService);
    const awarded = props?.awarded ?? 0;
    const freeSpins = i18n.get('free_spins_uc').trim();
    const freeSpinsPattern = new RegExp(
      freeSpins.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      'i',
    );
    const youWon = i18n
      .get('you_won_num_free_spins_uc', { featureCount: '' })
      .replace(freeSpinsPattern, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (this.mode === 'summary') {
      this.slots.text_title.text = i18n.get('total_win_uc');
      this.slots.text_youwon.text = '';
      this.slots.text_count.text = props?.totalWin ?? '';
      this.slots.text_freespins.text = i18n
        .get('num_free_spins_played', {
          totalFreespins: String(awarded),
          x: '',
        })
        .trim();
    } else if (this.mode === 'maxWin') {
      this.slots.text_title.text = i18n.get('max_win');
      this.slots.text_youwon.text = '';
      this.slots.text_count.text = props?.totalWin ?? '';
      this.slots.text_freespins.text = '';
    } else if (this.mode === 'retrigger') {
      const retrigger = i18n
        .get('win_amount_retrigger_fs', { nbSpinFs: '' })
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
        .pop();
      this.slots.text_title.text = i18n.get('congratulations_uc');
      this.slots.text_youwon.text = youWon;
      this.slots.text_count.text = String(awarded);
      this.slots.text_freespins.text = retrigger ?? i18n.get('free_spins_uc');
    } else {
      this.slots.text_title.text =
        props?.featureName || i18n.get('congratulations_uc');
      this.slots.text_youwon.text = youWon;
      this.slots.text_count.text = String(awarded);
      this.slots.text_freespins.text = i18n.get('free_spins_uc');
    }

    this.slots.text_press.text = i18n.get('click_continu');
  }

  private placeOnStage(): void {
    const layer = registry.getService(LayerService).getLayer(CoreLayer.WIN_UI);
    const { x, y, width, height } = this.spine.skeleton.data;
    // getLocalBounds follows the text_safe box, which is only the center copy.
    // The skeleton bounds cover the board, wheel, and leaves. Spine stores that
    // box y-up; the display object is y-down. Extra height keeps the art off
    // the top and bottom of the viewport.
    const verticalBleed = height * 0.1;
    const area = {
      x,
      y: -(y + height) - verticalBleed,
      width,
      height: height + verticalBleed * 2,
    };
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
    // this.fitDim();
    // registry
    //   .getService(CanvasService)
    //   .addResizeListener(AlohaCanvas.canvasGame, this.onResize);
    gsap.to(this.dim, { alpha: DIM_ALPHA, duration: DIM_FADE_SECONDS });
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
    this.dim.clear();
    this.dim
      .rect(
        topLeft.x,
        topLeft.y,
        bottomRight.x - topLeft.x,
        bottomRight.y - topLeft.y,
      )
      .fill(0x000000);
  }

  private armContinue(): void {
    if (this.continueArmed) {
      return;
    }
    this.continueArmed = true;
    registry
      .getService(EventsService)
      .router.once(IncomingVendorEvent.onClickScreen, this.onContinueClick);
  }

  private playOut(): void {
    if (this.mode === 'summary') {
      registry
        .getService(EventsService)
        .router.emit(
          AudioEvent.onAnimationPlayed,
          'hideFsBoardWinSummaryEvent',
        );
    }
    gsap.to(this.dim, { alpha: 0, duration: DIM_FADE_SECONDS });
    this.spine.state.setAnimation(0, 'out', false);
  }

  private finish(): void {
    if (this.finished) {
      return;
    }
    this.finished = true;
    const spine = this.spine;
    const dim = this.dim;
    const resolve = this.resolvePlay;
    registry
      .getService(CanvasService)
      .removeResizeListener(AlohaCanvas.canvasGame, this.onResize);
    registry
      .getService(EventsService)
      .router.off(IncomingVendorEvent.onClickScreen, this.onContinueClick);
    queueMicrotask(() => {
      gsap.killTweensOf(dim);
      dim.destroy();
      spine.removeSlotObjects();
      spine.destroy();
      resolve?.();
    });
  }
}

function fontSizeFor(slot: TextSlot): number {
  if (slot === 'text_count') {
    return 110;
  }
  if (slot === 'text_press') {
    return 28;
  }
  return 48;
}
