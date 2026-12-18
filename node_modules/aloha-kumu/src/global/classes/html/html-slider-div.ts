import { BuyBonusContentIds } from '@kumu/components/html/menu/html-menu-enums';
import { addKumuClickListeners } from '@kumu/global/functions/add-kumu-click-listener';
import gsap from 'gsap';

const svgns = 'http://www.w3.org/2000/svg';

/**
 * Class to create a slider for portrait and flat display on landscape
 * With dynamical number of pages
 *
 */
export class HtmlSliderDiv {
  /** Array of circles for each page displaying current position*/
  private circles: SVGCircleElement[] = [];
  /** Array of Html Div containing each page */
  protected featureDiv: HTMLDivElement[] = [];
  /** Array of Images for each page */
  protected imageDiv: HTMLImageElement[] = [];
  /** Position X of the mouse */
  private positionX: number;
  /** HTML Div containing the all slider */
  private containerSliderDiv: HTMLDivElement;
  /** Value of the transform:translateX of the container */
  private containerTranslateX: number;
  /** Callback when moving slider starts */
  private onStartCallback: (event: MouseEvent | TouchEvent) => void;
  /** Callback when slider is moving */
  private onMoveCallback: (event: MouseEvent | TouchEvent) => void;
  /** Callback when moving slider ends */
  private onEndCallback: (event: MouseEvent | TouchEvent) => void;
  /** Get the current orientation of the device */
  private mediaOrientation: MediaQueryList;
  /** Callback when the orientation changes */
  private onOrientationCallback: (event: MediaQueryListEvent) => void;
  /** Callback when the screen get resized */
  private onResizeCallback: (event: MediaQueryListEvent) => void;
  /** Current page displayed */
  private currentPosition: number = 0;
  /** Is arrow switch are showing */
  private showingArrowSwitch: boolean = true;

  constructor(
    /** Parent Div container */
    protected containerDiv: HTMLDivElement,
    indexSvg: SVGImageElement,
    /** Left Arrow SVG */
    protected leftArrow: SVGElement = null,
    /** Right Arrow SVG */
    protected rightArrow: SVGElement = null,
    /** Is selection possible */
    protected selection?: boolean,
    /**  */
    protected selectionCallback?: (newPosition: number) => void
  ) {
    this.containerSliderDiv = containerDiv.firstElementChild as HTMLDivElement;
    this.calculateTranslateX();

    this.featureDiv = Array.from(
      this.containerSliderDiv.children
    ) as HTMLDivElement[];

    this.featureDiv.forEach((featureDiv: HTMLDivElement, index: number) => {
      const circle = document.createElementNS(svgns, 'circle');
      circle.cx.baseVal.value = 12 + 30 * index;
      circle.cy.baseVal.value = 14;
      circle.r.baseVal.value = 8;
      circle.style.fill = 'black';
      circle.style.stroke = 'white';
      circle.style.strokeWidth = '4px';

      indexSvg.appendChild(circle);

      addKumuClickListeners(circle, (event) =>
        this.onPositionChanged(index, event)
      );
      if (selection === true) {
        addKumuClickListeners(featureDiv, (event) => {
          event.stopImmediatePropagation();
          if (!this.mediaOrientation.matches) {
            this.onCurrentPositionChanged(index);
          }
        });
      }

      this.circles[index] = circle;
      this.imageDiv[index] = featureDiv.getElementsByClassName(
        BuyBonusContentIds.IMAGE_SELECTED
      )[0] as HTMLImageElement;
    });

    indexSvg.setAttribute('width', '' + (24 + (this.circles.length - 1) * 30));
    this.refreshCircles();
    this.refreshSelectedDiv();
    this.initEventListener();
  }

  /**
   * Destroy this current slider
   */
  public destroy() {
    this.mediaOrientation.removeEventListener(
      'change',
      this.onOrientationCallback
    );
    removeEventListener('resize', this.onResizeCallback);
    this.removeSliderListener();
    this.containerSliderDiv = undefined;
  }

  /**
   * Initiate Callback and Event listerner
   */
  protected initEventListener(): void {
    this.onStartCallback = (event) => this.onStartEvent(event);
    this.onMoveCallback = (event) => this.onMoveEvent(event);
    this.onOrientationCallback = (event) => this.onOrientationEvent(event);
    this.onResizeCallback = () => this.onResizeEventEvent();
    this.onEndCallback = (event) => this.onEndEvent(event);

    this.mediaOrientation = window.matchMedia('(orientation: portrait)');

    if (this.mediaOrientation.matches) {
      this.moveSlider();
      this.addSliderListener();
      addEventListener('resize', this.onResizeCallback);
    } else {
      this.containerTranslateX = 0;
      this.moveSlider();
    }

    addKumuClickListeners(this.containerSliderDiv, this.onEndCallback);

    if (this.leftArrow !== null) {
      this.leftArrow.style.opacity = '0';
      this.applySwitchArrow();
      addKumuClickListeners(this.leftArrow, (event) => {
        event.stopImmediatePropagation();
        this.onArrowEvent(false);
      });
      addKumuClickListeners(this.rightArrow, (event) => {
        event.stopImmediatePropagation();
        this.onArrowEvent(true);
      });
    }
    this.containerSliderDiv.addEventListener('touchend', this.onEndCallback);

    this.mediaOrientation.addEventListener(
      'change',
      this.onOrientationCallback
    );
  }

  /**
   * Action on arrow click
   * @param right - Is right arrow or left
   */
  protected onArrowEvent(right: boolean): void {
    if (right === true) {
      if (this.currentPosition + 1 >= this.circles.length) {
        return;
      }
      this.currentPosition = this.currentPosition + 1;
    } else {
      if (this.currentPosition <= 0) {
        return;
      }
      this.currentPosition = this.currentPosition - 1;
    }
    this.onPositionChanged(this.currentPosition);
  }

  /**
   * Manage the animation show/hide of arrows
   * @param showing - Force show or hide
   * @returns
   */
  protected switchArrowOpacity(showing: boolean): void {
    if (this.leftArrow === null || showing === this.showingArrowSwitch) {
      return;
    }
    this.showingArrowSwitch = showing;
    const show: string = showing ? '1' : '0';

    if (this.currentPosition <= 0) {
      this.leftArrow.style.opacity = '0';
      gsap.to(this.rightArrow, {
        duration: 0.3,
        opacity: show,
        onComplete: () => {
          this.applySwitchArrow();
        },
      });
    } else if (this.currentPosition + 1 >= this.circles.length) {
      this.rightArrow.style.opacity = '0';
      gsap.to(this.leftArrow, {
        duration: 0.3,
        opacity: show,
        onComplete: () => {
          this.applySwitchArrow();
        },
      });
    } else {
      gsap.to(this.leftArrow, {
        duration: 0.3,
        opacity: show,
        onUpdate: () => {
          this.rightArrow.style.opacity = show;
        },
        onComplete: () => {
          this.applySwitchArrow();
        },
      });
    }
  }

  /**
   * Apply display on arrows
   */
  protected applySwitchArrow(): void {
    [this.leftArrow, this.rightArrow].forEach((arrow: SVGElement) => {
      if (arrow.style.opacity === '0') {
        (arrow.firstElementChild as SVGImageElement).style.display = 'none';
      } else {
        (arrow.firstElementChild as SVGImageElement).style.display = 'block';
      }
    });
  }

  /**
   * Action when screen is resize
   */
  protected onResizeEventEvent(): void {
    if (this.mediaOrientation.matches) {
      this.calculateTranslateX();
    }
    this.moveSlider();
  }

  /**
   * Action when orientation is changed
   * @param event - Media Query Event
   */
  protected onOrientationEvent(event: MediaQueryListEvent): void {
    if (this.containerSliderDiv === undefined) {
      return;
    }
    if (event.matches) {
      this.addSliderListener();
      this.refreshCircles();
      addEventListener('resize', this.onResizeCallback);

      gsap.to(this.containerSliderDiv.style, {
        duration: 1,
        onStart: () => {
          this.animateSlider();
        },
      });
    } else {
      this.removeSliderListener();
      this.refreshSelectedDiv();
      removeEventListener('resize', this.onResizeCallback);
      this.containerTranslateX = 0;
      this.moveSlider();
    }
  }

  /**
   * Action when slide start moving
   * @param event - Mouse an Touch event
   */
  protected onStartEvent(event: MouseEvent | TouchEvent): void {
    event.stopImmediatePropagation();
    this.switchArrowOpacity(false);
    if (event instanceof MouseEvent) {
      this.positionX = event.screenX;
    } else {
      this.positionX = event.touches[0].screenX;
    }
    this.containerSliderDiv.addEventListener('mousemove', this.onMoveCallback);
    this.containerSliderDiv.addEventListener('touchmove', this.onMoveCallback);
  }

  /**
   * Remove Slider move and start Eventslistener
   */
  protected removeSliderListener() {
    this.switchArrowOpacity(false);
    this.containerSliderDiv.removeEventListener(
      'mousemove',
      this.onMoveCallback
    );
    this.containerSliderDiv.removeEventListener(
      'touchmove',
      this.onMoveCallback
    );
    this.containerSliderDiv.removeEventListener(
      'mousedown',
      this.onStartCallback
    );
    this.containerSliderDiv.removeEventListener(
      'touchstart',
      this.onStartCallback
    );
  }

  /**
   * Add start Eventslistener
   */
  protected addSliderListener() {
    this.switchArrowOpacity(true);
    this.containerSliderDiv.addEventListener('mousedown', this.onStartCallback);
    this.containerSliderDiv.addEventListener(
      'touchstart',
      this.onStartCallback
    );
  }

  /**
   * Action when moving the slider
   * @param event - Mouse an Touch event
   */
  protected onMoveEvent(event: MouseEvent | TouchEvent): void {
    let deltaPositionX;
    if (event instanceof MouseEvent) {
      if (event.buttons === 0) {
        this.animateSlider();
        return;
      }
      deltaPositionX = -this.positionX + event.screenX;
    } else {
      deltaPositionX = -this.positionX + event.touches[0].screenX;
    }

    this.containerSliderDiv.style.transform =
      'translateX(' + (this.containerTranslateX + deltaPositionX) + 'px)';

    let newPosition = -1;
    if (deltaPositionX > this.containerSliderDiv.clientWidth / 3) {
      newPosition = this.currentPosition - 1 < 0 ? 0 : this.currentPosition - 1;
    } else if (deltaPositionX < -this.containerSliderDiv.clientWidth / 3) {
      newPosition =
        this.currentPosition + 1 >= this.circles.length - 1
          ? this.circles.length - 1
          : this.currentPosition + 1;
    }
    if (newPosition !== -1 && newPosition !== this.currentPosition) {
      this.onPositionChanged(newPosition);
    }
  }

  /**
   * Action when the slider end moving
   * @param event - Mouse an Touch event
   */
  protected onEndEvent(event: Event): void {
    if (this.mediaOrientation.matches) {
      event.stopImmediatePropagation();
    } else {
      if (this.selection === true) {
        return;
      }
    }
    if (this.positionX === null) {
      return;
    }
    this.positionX = null;
    this.animateSlider();
  }

  /**
   * Action when the current position is changed
   * from the slider move
   * @param position - new position
   */
  protected onCurrentPositionChanged(position: number) {
    this.currentPosition = position;
    this.refreshSelectedDiv();
    if (typeof this.selectionCallback === 'function') {
      this.selectionCallback(this.currentPosition);
    }
  }

  /**
   * Action when the position of the slider is changed
   * @param position - New position
   * @param event - Mouse an Touch event
   */
  protected onPositionChanged(position: number, event?: Event) {
    if (event !== undefined) {
      event.stopImmediatePropagation();
    }
    this.currentPosition = position;
    this.animateSlider();
    this.refreshCircles();
  }

  /**
   * Animate slider when position is changed
   */
  protected animateSlider(): void {
    this.removeSliderListener();
    this.calculateTranslateX();

    gsap.to(this.containerSliderDiv.style, {
      duration: 0.3,
      transform: 'translateX(' + this.containerTranslateX + 'px)',
      onComplete: () => {
        this.addSliderListener();
        if (typeof this.selectionCallback === 'function') {
          this.switchArrowOpacity(true);
          this.selectionCallback(this.currentPosition);
        }
      },
    });
  }

  /**
   * Move the slider with the calculated {@link containerTranslateX}
   */
  private moveSlider(): void {
    this.containerSliderDiv.style.transform =
      'translateX(' + this.containerTranslateX + 'px)';
  }

  /**
   * Calculate the position of the slider
   */
  private calculateTranslateX(): void {
    this.containerTranslateX =
      -this.currentPosition * this.containerSliderDiv.clientWidth -
      this.currentPosition * 4;
  }

  /**
   * refresh the circles
   */
  protected refreshCircles(): void {
    this.circles.forEach((circle: SVGCircleElement, index: number) => {
      if (index === this.currentPosition) {
        circle.style.fill = 'white';
      } else {
        circle.style.fill = 'black';
      }
    });
  }

  /**
   * Refresh the pages with the selected feature
   */
  protected refreshSelectedDiv(): void {
    if (this.selection !== true) {
      return;
    }
    this.featureDiv.forEach((featureDiv: HTMLDivElement, index: number) => {
      if (this.currentPosition === index) {
        featureDiv.classList.toggle(BuyBonusContentIds.FEATURE_SELECTED, true);
        this.imageDiv[index].classList.toggle(
          BuyBonusContentIds.IMAGE_SELECTED,
          false
        );
      } else {
        featureDiv.classList.toggle(BuyBonusContentIds.FEATURE_SELECTED, false);
        this.imageDiv[index].classList.toggle(
          BuyBonusContentIds.IMAGE_SELECTED,
          true
        );
      }
    });
  }
}
