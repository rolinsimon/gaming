import {
  ICarouselPositionsProps,
  IKumuPopupPixiCarouselContentProps,
  IKumuPopupPixiContentProps,
} from '@kumu/components/html/popup/popup-interfaces';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import { GameSettingsEvent } from '@kumu/services/services-enums';
import { deepMerge, Log } from '@kumu/utils';
import gsap from 'gsap';
import { Container } from 'pixi.js';
import {
  defaultPixiPopupContentProps,
  PixiPopupDefaultContent,
} from './pixi-popup-default-content';

export const defaultPixiPopupCarouselContentProps: IKumuPopupPixiCarouselContentProps =
  deepMerge({}, defaultPixiPopupContentProps, {
    carousel: {
      durationTransition: 0.8,
      durationShowing: 2,
      delay: 2,
      positionsProps: [
        {
          position: {
            x: 1450,
            y: 200,
            duration: 1,
          },
          scale: {
            x: 0,
            y: 0,
            duration: 1,
          },
          alpha: { value: 0, duration: 1 },
        },
        {
          position: {
            x: 0,
            y: 200,
            duration: 1,
            ease: 'power2.in',
          },
          scale: {
            x: 1,
            y: 1,
            duration: 1,
            ease: 'circ.in',
          },
          alpha: { value: 1, duration: 0.5, delay: 0.5, ease: 'power2.out' },
        },
        {
          position: {
            x: -1450,
            y: 200,
            delay: 0.5,
            duration: 1,
            //   ease: 'power2.in',
          },
          scale: {
            x: 0,
            y: 0,
            delay: 0.5,
            duration: 1,
            // ease: 'circ.out',
            // ease: 'back.in',
          },
          alpha: { value: 0, duration: 1, delay: 0.5, ease: 'power2.in' },
        },
      ],
    },
  });

export const popupCarouselContainer = 'carousel';

/**
 * Class for the Default content of a popup
 */
export class PixiPopupCarouselContent extends PixiPopupDefaultContent {
  declare protected properties: IKumuPopupPixiCarouselContentProps;
  protected carouselTl: gsap.core.Timeline;
  protected tlLabels: string[] = [];

  constructor(
    props: DeepPartial<IKumuPopupPixiContentProps> = defaultPixiPopupCarouselContentProps,
  ) {
    super(props);
  }
  public async show(
    onHideCallback: () => void = () => {},
    props?: DeepPartial<IKumuPopupPixiContentProps>,
  ): Promise<void> {
    super.show(onHideCallback, props);
    // return;

    const { portrait } = this.popupContainer.getOrientationLayers();
    const carouselContainer = this.layerService.recursiveSearchChildByLabel(
      portrait,
      popupCarouselContainer,
    );
    const carousel = this.properties.carousel;
    const carouselPosProps = carousel.positionsProps;

    this.carouselTl = gsap.timeline({
      delay: carousel.delay,
      repeat: -1,
      repeatDelay: carousel.durationShowing - carousel.durationTransition,
    });
    this.carouselTl.pause();

    carouselContainer.children.forEach((board: Container, indexChild) => {
      if (carouselPosProps[indexChild] === undefined) {
        Log.throw(
          `[PixiPopupCarouselContent] Not enough ICarouselPositionsProps for ${carouselContainer.children.length} children`,
        );
      }
      board.x = carouselPosProps[indexChild].position.x;
      board.y = carouselPosProps[indexChild].position.y;

      board.scale.x = carouselPosProps[indexChild].scale.x;
      board.scale.y = carouselPosProps[indexChild].scale.y;

      board.alpha = carouselPosProps[indexChild].alpha.value;

      carouselPosProps.forEach(
        (carouselPosProp: ICarouselPositionsProps, indexPosProp) => {
          void carouselPosProp;
          const indexTo =
            (indexChild + indexPosProp + 1) % carouselPosProps.length;
          const propsTo = carouselPosProps[indexTo];
          if (this.tlLabels[indexPosProp] === undefined) {
            this.tlLabels[indexPosProp] = `carouselPos${indexPosProp}`;
            this.carouselTl.addLabel(
              this.tlLabels[indexPosProp],
              indexPosProp * carousel.durationShowing,
            );
          }
          this.carouselTl.to(
            board,
            {
              x: propsTo.position.x,
              y: propsTo.position.y,
              duration:
                propsTo.position.duration ?? carousel.durationTransition,
              ease: propsTo.position.ease,
              delay: propsTo.position.delay,
            },
            this.tlLabels[indexPosProp],
          );
          this.carouselTl.to(
            board.scale,
            {
              x: propsTo.scale.x,
              y: propsTo.scale.y,
              duration: propsTo.scale.duration ?? carousel.durationTransition,
              ease: propsTo.scale.ease,
              delay: propsTo.scale.delay,
            },
            this.tlLabels[indexPosProp],
          );
          this.carouselTl.to(
            board,
            {
              alpha: propsTo.alpha.value,
              duration: propsTo.alpha.duration ?? carousel.durationTransition,
              ease: propsTo.alpha.ease,
              delay: propsTo.alpha.delay,
            },
            this.tlLabels[indexPosProp],
          );
        },
      );
    });
  }

  protected onShowComplete(): void {
    super.onShowComplete();
    const mediaOrientation = window.matchMedia('(orientation: portrait)');
    if (mediaOrientation.matches) {
      this.carouselTl.play();
    }
    document.addEventListener('visibilitychange', () => {
      this.playPause(!document.hidden);
    });

    this.eventsService.router.on(
      GameSettingsEvent.onRefreshOrientationLayer,
      (isPortrait) => {
        this.playPause(isPortrait);
      },
    );
  }

  protected playPause(play: boolean) {
    if (play) {
      this.carouselTl.play();
    } else {
      this.carouselTl.pause();
    }
  }

  public async hide(): Promise<void> {
    this.carouselTl.pause();
    super.hide();
  }

  protected onHideComplete(): void {
    super.onHideComplete();
    this.popupContainer.removeChildren();
  }
}
