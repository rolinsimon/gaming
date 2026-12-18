import { Spine } from '@esotericsoftware/spine-pixi-v8';
import { PopupDefaultContent } from '@kumu/components/html/popup/popup-default-content';
import {
  IKumuPopupPixiContentProps,
  IPixiPopupsContainerProps,
  IPixiPopupsOrientationProps,
  IPixiPopupsTransitionProps,
  ISpineButton,
  ISpineText,
  ITextArea,
} from '@kumu/components/html/popup/popup-interfaces';
import { AlohaCanvas } from '@kumu/core-enums';
import {
  applyResponsiveLayout,
  defaultResponsiveLayout,
  LayoutBounds,
} from '@kumu/global/responsive-layout';
import { ZoomIn } from '@kumu/global/scenes/transitions/zoom-in';
import { ZoomOut } from '@kumu/global/scenes/transitions/zoom-out';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import { registry } from '@kumu/registry/registry';
import { AssetService } from '@kumu/services/assets/asset-service';
import { CanvasService } from '@kumu/services/canvas/canvas-service';
import { CoreLayer, LayerService } from '@kumu/services/layer/layer-service';
import { LocalisationService } from '@kumu/services/localisation/localisation-service';
import { StateServiceEvent } from '@kumu/services/services-enums';
import { deepMerge, Log } from '@kumu/utils';
import {
  Container,
  ContainerChild,
  Graphics,
  Rectangle,
  Sprite,
  Text,
  TextStyle,
  TextStyleOptions,
} from 'pixi.js';
import { PixiPopupContainerComponent } from './pixi-popup-container-component';
export const useAVariable = 'Variable:';

export const defaultPixiPopupContentProps: IKumuPopupPixiContentProps = {
  // autoShow: false,
  showOverlayProps: {
    opacity: 0.0,
    duration: 0.5,
    delay: 0,
    continue: true,
  },
  hideOverlayProps: {
    duration: 0.5,
    delay: 0.3,
  },
  // clickEventDelay: 1000,
  transitionInClass: ZoomIn || null,
  transitionOutClass: ZoomOut || null,
  transitionInProps: {
    delay: 0,
    duration: 0.5,
    scaleFrom: {
      x: 0.8,
      y: 0.8,
    },
    scaleTo: {
      x: 1,
      y: 1,
    },
    ease: 'bounce.out',
  },
  transitionOutProps: {
    delay: 0,
    duration: 0.5,
    scaleFrom: {
      x: 1,
      y: 1,
    },
    scaleTo: {
      x: 0,
      y: 0,
    },
    ease: 'bounce.in',
  },
  portrait: undefined,
  landscape: undefined,
  defaultTextStyle: {
    fontSize: 50,
    fill: '#ffffff',
    stroke: '#000000',
    align: 'center',
  },
  autoShow: false,
  hasOrientation: true,
  layerName: CoreLayer.WIN_UI,

  layout: defaultResponsiveLayout,
};

/**
 * Class for the Default content of a popup
 */
export class PixiPopupDefaultContent extends PopupDefaultContent {
  /** LayerService {@link LayerService}*/
  protected layerService: LayerService;
  protected assetsService: AssetService;
  protected canvasService: CanvasService;
  declare protected properties: IKumuPopupPixiContentProps;
  declare protected popupContainer: PixiPopupContainerComponent;
  declare protected content: Container;
  protected transitionsLandscape: IPixiPopupsTransitionProps;
  protected transitionsPortrait: IPixiPopupsTransitionProps;
  protected static: Sprite;
  protected spines: { spine: Spine; animationsOut: string[] }[];
  protected gameCanvas: HTMLCanvasElement;
  protected buttons: { button: Container; callback: () => {} }[];
  protected buttonClicked: boolean;
  protected language: string;
  protected fontByLanguage: any;

  constructor(
    props: DeepPartial<IKumuPopupPixiContentProps> = defaultPixiPopupContentProps,
  ) {
    const popupContainer = registry.getComponent(PixiPopupContainerComponent);
    super(props, popupContainer);
    this.canvasService = registry.getService(CanvasService);
    this.layerService = registry.getService(LayerService);
    this.assetsService = registry.getService(AssetService);

    this.popupContainer = popupContainer;
    this.spines = [];
    this.buttons = [];
    this.language = registry.getService(LocalisationService).localeString;
    this.fontByLanguage = this.assetsService.getFontByLanguage();
  }

  public async show(
    onHideCallback: () => void = () => {},
    props?: DeepPartial<IKumuPopupPixiContentProps>,
  ): Promise<void> {
    this.gameCanvas = this.canvasService.getCanvas(AlohaCanvas.canvasGame);
    this.properties = deepMerge(this.properties, props);
    this.onHideCallback = onHideCallback;

    const { portrait, landscape } = this.popupContainer.getOrientationLayers();
    this.transitionsPortrait = this.buildOrientationLayout(
      this.properties.portrait,
      portrait,
    );
    this.transitionsPortrait.transitionIn.setProps({
      onCompleteCallback: () => this.onShowComplete(),
    });
    this.transitionsPortrait.transitionOut.setProps({
      onCompleteCallback: () => this.onHideComplete(),
    });

    this.transitionsLandscape = this.buildOrientationLayout(
      this.properties.landscape,
      landscape,
    );
    if (this.properties.showOverlayProps.continue === true) {
      this.eventsService.router.once(
        StateServiceEvent.onOverlayContinueClick,
        async () => {
          this.hide();
        },
      );
    }
    this.popupContainer.refreshOrientationLayer();
    this.transitionsPortrait.transitionIn.play();
    return this.transitionsLandscape.transitionIn.play() ?? Promise.resolve();
  }

  protected buildOrientationLayout(
    orientationProps: IPixiPopupsOrientationProps,
    layer: Container,
  ): IPixiPopupsTransitionProps {
    this.setStatics([orientationProps.mainContainer], layer);
    let mainContainer = layer.getChildByLabel(
      orientationProps.mainContainer.label ?? 'main',
    );
    if (!mainContainer) {
      mainContainer = layer;
    }
    const { transitionInClass: InClass, transitionOutClass: OutClass } =
      this.properties;
    const transitionIn = new InClass(mainContainer);
    transitionIn.setProps(this.properties.transitionInProps);
    const transitionOut = new OutClass(mainContainer);
    transitionOut.setProps(this.properties.transitionOutProps);
    this.setStatics(orientationProps.statics, mainContainer);
    return { transitionIn: transitionIn, transitionOut: transitionOut };
  }

  protected onShowComplete(): void {
    this.buttonClicked = false;
    this.buttons.forEach((button) => {
      ['tap', 'click'].forEach((event) => {
        button.button.addEventListener(event, () => {
          if (this.buttonClicked === false) {
            this.buttonClicked = true;
            button.callback();
          }
        });
      });
    });
    super.onShowComplete();
  }

  public async hide(): Promise<void> {
    this.spines.forEach((spine) => {
      spine.spine.on('animationcomplete', () => {
        this.onHideComplete();
      });
      spine.animationsOut.forEach((animationOutName, index) => {
        spine.spine.state.setAnimation(index, animationOutName, false);
      });
    });
    this.gameCanvas.style.pointerEvents = 'none';
    this.popupContainer.hideOverlay(this.properties.hideOverlayProps);
    this.transitionsPortrait.transitionOut.play();
    return this.transitionsLandscape.transitionOut.play() ?? Promise.resolve();
  }

  protected onHideComplete(): void {
    super.onHideComplete();

    this.spines.forEach((spine) => {
      spine.spine.removeSlotObjects();
      spine.spine.destroy();
    });
    this.popupContainer.removeChildren();
  }

  public getStatic(): Sprite {
    return this.static;
  }

  protected setStatics(
    statics: IPixiPopupsContainerProps[],
    content: Container<ContainerChild>,
  ): void {
    statics.forEach((staticProps) => {
      let { dimension } = staticProps;
      const {
        anchor,
        frame,
        atlas,
        scale,
        offset,
        statics,
        pivot,
        type,
        label,
        angle,
      } = staticProps;

      let sprite: Container | Sprite | Text | Spine;
      if (type === 'container') {
        sprite = new Container();
      } else if (type === 'text') {
        sprite = this.createText(staticProps);
      } else if (type === 'spine') {
        const result = this.createSpine(staticProps);
        sprite = result.spine;
        dimension = result.dimension;
      } else if (type === 'sprite') {
        sprite = this.assetsService.createSprite(frame, atlas);
        if (anchor) {
          (sprite as Sprite).anchor.set(anchor.x, anchor.y);
        } else {
          (sprite as Sprite).anchor.set(0.5);
        }
      }
      if (label) {
        sprite.label = label;
      }
      if (angle) {
        sprite.angle = angle;
      }

      if (scale) {
        sprite.scale.set(scale.x, scale.y);
      }
      if (offset) {
        sprite.position.set(offset.x, offset.y);
      }
      if (pivot) {
        sprite.pivot.set(pivot.x, pivot.y);
      }
      if (statics) {
        this.setStatics(statics, sprite);
      }
      if (dimension) {
        this.applyDimension(sprite, dimension);
      }
      content.addChild(sprite);
    });
  }

  protected applyDimension(
    sprite: Container | Sprite | Text | Spine,
    dimension: LayoutBounds,
  ) {
    applyResponsiveLayout(sprite, {
      bounds: {
        landscape: dimension,
        portrait: dimension,
      },
    });
  }

  protected getTextStyle(textStyle: TextStyle | TextStyleOptions): TextStyle {
    const style = deepMerge(
      {
        wordWrap: true,
      },
      this.properties.defaultTextStyle,
      textStyle,
    );
    if (
      this.fontByLanguage !== undefined &&
      Object.keys(this.fontByLanguage).includes(this.language)
    ) {
      style.fontFamily = this.fontByLanguage[this.language];
    }
    return style;
  }

  protected createText(staticProps: IPixiPopupsContainerProps): Text {
    let { anchor } = staticProps;
    const { label, textArea, textStyle, labelsReplacement } = staticProps;

    const style = this.getTextStyle(textStyle);
    let text = this.i18nService.get(label);

    if (Object.keys(this.properties).includes(label)) {
      text = (this.properties as any)[label];
    } else {
      if (Array.isArray(labelsReplacement)) {
        const replacement: Record<string, string> = {};
        labelsReplacement.forEach((labelReplacement) => {
          if (Object.keys(this.properties).includes(labelReplacement)) {
            replacement[labelReplacement] = (this.properties as any)[
              labelReplacement
            ];
          }
        });
        text = this.i18nService.get(label, replacement);
      } else {
        text = this.i18nService.get(
          label,
          (labelsReplacement as Record<string, string>) ?? {},
        );
      }
    }

    const sprite = new Text({
      text: text,
      style: style,
    });

    if (!anchor) {
      anchor = { x: 0.5, y: 0 };
    }
    sprite.anchor.set(anchor.x, anchor.y);
    if (textArea) {
      this.applyTextArea(sprite, textArea, style, anchor);
    }
    // content.addChild(area);
    return sprite;
  }

  protected applyTextArea(
    sprite: Text,
    textArea: ITextArea,
    style: TextStyle | TextStyleOptions,
    anchor?: { x: number; y: number },
  ) {
    if (textArea.show) {
      const graphics = new Graphics();
      graphics.alpha = 0.2;
      graphics.rect(
        -textArea.width * (anchor?.x ?? 0.5),
        -textArea.height * (anchor?.y ?? 0.5),
        textArea.width,
        textArea.height,
      );
      graphics.fill('#dae956');
      sprite.addChild(graphics);
    }
    const baseFontSize = Number(style?.fontSize);
    const newFontSize = this.popupContainer.fitTextToArea(
      sprite as Text,
      textArea,
      baseFontSize,
    );

    sprite.style.wordWrapWidth = textArea.width;
    if (__DEBUG__ && baseFontSize > newFontSize + 10) {
      Log.d(
        `Text "${sprite.text}" from ${baseFontSize} to ${newFontSize} could be optimized`,
      );
    }
  }

  protected createSpine(staticProps: IPixiPopupsContainerProps): {
    spine: Spine;
    dimension: LayoutBounds;
  } {
    let { dimension } = staticProps;
    const { spineProps } = staticProps;

    const spine = this.assetsService.createSpine(
      spineProps.skeletonName,
      spineProps.atlasName,
    );
    const animationsOut: string[] = [];
    if (spineProps.animations.in) {
      spine.state.setAnimation(0, spineProps.animations.in, false);
    }
    if (spineProps.animations.idle) {
      spine.state.addAnimation(0, spineProps.animations.idle, true, 0);
    }
    if (spineProps.animations.buttonIn) {
      spine.state.setAnimation(1, spineProps.animations.buttonIn, false);
    }

    // spine.state.setAnimation(1, 'buttons_in', false);
    if (spineProps.animations.out) {
      animationsOut.push(spineProps.animations.out);
    }
    if (spineProps.animations.buttonOut) {
      animationsOut.push(spineProps.animations.buttonOut);
    }
    if (!dimension) {
      const { x, y, width, height } = spine.skeleton.data;
      const verticalBleed = height * (spineProps.verticalBleed ?? 0.1);

      dimension = {
        x: x,
        y: -(y + height) - verticalBleed,
        width,
        height: height + verticalBleed * 2,
      };
    }
    if (spineProps.texts) {
      this.attachTexts(spine, spineProps.texts);
    }
    if (spineProps.buttons) {
      this.gameCanvas.style.pointerEvents = 'all';

      this.attachButtons(spine, spineProps.buttons);
    }
    this.spines.push({ spine, animationsOut });
    return { spine, dimension };
  }

  private attachTexts(spine: Spine, spineTexts: ISpineText[]) {
    // const slots = {} as Record<TextSlot, Text>;
    // for (const name of TEXT_SLOTS) {
    spineTexts.forEach((spineText) => {
      const style = this.getTextStyle(spineText.style);

      let text: string, key18: string;
      const replacement: Record<string, string> = {};

      if (spineText.text) {
        text = this.replaceByVariable(spineText.text);
      } else {
        if (spineText.keyI18) {
          key18 = this.replaceByVariable(spineText.keyI18);

          if (spineText.replacementsI18) {
            for (const key in spineText.replacementsI18) {
              replacement[key] = this.replaceByVariable(
                spineText.replacementsI18[key],
              );
            }
          }

          text = this.i18nService.get(key18, replacement ?? undefined);
        }
      }
      if (text === undefined) {
        return;
      }
      const pixiText = new Text({
        text: text,
        style: style,
      });
      pixiText.anchor.set(0.5);
      if (spineText.textArea) {
        this.applyTextArea(pixiText, spineText.textArea, style);
      }
      spine.addSlotObject(spineText.slotName, pixiText, {
        followAttachmentTimeline: false,
      });
    });
  }

  private attachButtons(spine: Spine, spineButtons: ISpineButton[]) {
    spineButtons.forEach((spineButton) => {
      // const slot =  spine.skeleton.findSlot(spineButton.slotName);
      const { hitArea, slotName, callback } = spineButton;
      const container = spine.getSlotObject(slotName);

      container.eventMode = 'static';
      container.cursor = 'pointer';

      if (hitArea.show) {
        const graphics = new Graphics();
        graphics.alpha = 0.2;
        graphics.rect(
          -hitArea.width * 0.5,
          -hitArea.height * 0.5,
          hitArea.width,
          hitArea.height,
        );
        graphics.fill('#dae956');
        container.addChild(graphics);
      }
      container.hitArea = new Rectangle(
        -hitArea.width * 0.5,
        -hitArea.height * 0.5,
        hitArea.width,
        hitArea.height,
      );

      this.buttons.push({
        button: container,
        callback: this.replaceByVariable(callback),
      });
    });
  }

  protected replaceByVariable(txt: string): any {
    return txt.includes(useAVariable)
      ? (this.properties as any)[txt.split(':')[1]]
      : txt;
  }
}
