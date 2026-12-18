import gsap from 'gsap';

import { BaseComponent } from '@kumu/components/base-component';
import {
defaultPreloaderProps,
IPreloaderProps,
} from '@kumu/components/preloader/preloader-props';
import preloaderTemplate from '@kumu/components/preloader/preloader.html.ejs';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import { registry } from '@kumu/registry/registry';
import { EventsService } from '@kumu/services/events/events-service';
import { AssetLoaderEvent } from '@kumu/services/services-enums';
import { limitToRange,renderTemplate } from '@kumu/utils';
/**
 * Component displaying a pre-loader
 */
export class PreloaderComponent extends BaseComponent<IPreloaderProps> {
  /** Default properties  for the lodaer*/
  protected defaultProperties: DeepPartial<IPreloaderProps> =
    defaultPreloaderProps;
  /** EventsService {@link EventsService}*/
  protected declare eventsService: EventsService;
  /** Container of the loading assets */
  protected loadingContainer: HTMLDivElement;
  /** Text displaying the progress in pourcent */
  protected loadingProgressText: HTMLDivElement;
  /** Progress bar fill up with progress*/
  protected loadingProgressBar: HTMLDivElement;
  /** Numeric value of the progress */
  protected progressValue: number = 0;
  /** Amount of different bundle */
  protected bundlesTotal: number;
  /** Amount of bundle left to do */
  protected bundlesLeft: number;

  /**
   * Initiate the HTML loader
   */
  public async init(): Promise<void> {
    this.eventsService = registry.getService(EventsService);
    this.mountPreloader();

    this.loadingContainer = document.getElementById(
      'loading-container'
    ) as HTMLDivElement;
    this.loadingProgressText = document.getElementById(
      'loading-progress-text'
    ) as HTMLDivElement;
    this.loadingProgressBar = document.getElementById(
      'loading-progress-bar'
    ) as HTMLDivElement;

    this.createEventHandlers();
    this.progressValue = 5;

    if (this.loadingProgressText) {
      this.loadingProgressText!.innerHTML = this.formatProgress(
        this.progressValue
      );
    }
    if (this.loadingProgressBar) {
      this.loadingProgressBar!.style.width = this.formatProgress(
        this.progressValue
      );
    }
  }

  /**
   * Use the shell preloader when the page already has one.
   * Inject the default markup only when it does not.
   */
  protected mountPreloader(): void {
    if (document.getElementById('loading-container')) {
      return;
    }

    const preloader = renderTemplate(preloaderTemplate, {});
    document.body.insertAdjacentHTML('beforeend', preloader);
  }

  /** Once loaded remove the preloader Div */
  public remove(): void {
    if (this.loadingContainer) {
      gsap.fromTo(
        this.loadingContainer,
        { opacity: 1 },
        {
          opacity: 0,
          delay: 0.5,
          onComplete: () => {
            this.loadingContainer.remove();
          },
        }
      );
    }
  }

  /**
   * Format the progress into pourcent
   * @param progress - Amount formatted
   * @returns formatted string progress
   */
  protected formatProgress(progress: number): string {
    return `${progress.toFixed(0)}%`;
  }

  /**
   * Function at load start
   * @param bundleIds - Array of id of Bundle
   */
  protected loadStartHandler(bundleIds: string[]): void {
    this.bundlesTotal = bundleIds.length;
    this.bundlesLeft = bundleIds.length;
  }

  /**
   * Create Loader Event
   */
  protected createEventHandlers(): void {
    this.eventsService.router.on(
      AssetLoaderEvent.onLoadStart,
      this.loadStartHandler,
      this
    );
    this.eventsService.router.on(
      AssetLoaderEvent.onBundleProgress,
      this.bundleProgressHandler,
      this
    );
    this.eventsService.router.on(
      AssetLoaderEvent.onLoadComplete,
      this.loadCompleteHandler,
      this
    );
    this.eventsService.router.on(
      AssetLoaderEvent.onBundleComplete,
      this.bundleCompleteHandler,
      this
    );
  }

  /** Action on load complete en remove event */
  protected loadCompleteHandler(): void {
    // Ensure UI shows 100% before hiding
    this.progressValue = 100;
    if (this.loadingProgressText) {
      this.loadingProgressText.innerHTML = this.formatProgress(
        this.progressValue
      );
    }
    if (this.loadingProgressBar) {
      this.loadingProgressBar.style.width = this.formatProgress(
        this.progressValue
      );
    }

    this.eventsService.router.off(
      AssetLoaderEvent.onLoadStart,
      this.loadStartHandler,
      this
    );
    this.eventsService.router.off(
      AssetLoaderEvent.onBundleComplete,
      this.bundleCompleteHandler,
      this
    );
    this.eventsService.router.off(
      AssetLoaderEvent.onLoadComplete,
      this.loadCompleteHandler,
      this
    );
    this.eventsService.router.off(
      AssetLoaderEvent.onBundleProgress,
      this.bundleProgressHandler,
      this
    );
    this.remove();
  }

  /**
   * Action when a bundle is completed
   */
  protected bundleCompleteHandler(): void {
    this.bundlesLeft = limitToRange(0, this.bundlesTotal, this.bundlesLeft - 1);
  }

  /** Transform the rest of the bundle to progress */
  protected bundleProgressHandler(bundleId: string, progress: number): void {
    const segmentsPerc: number = 100 / this.bundlesTotal;
    const previousPerc: number =
      segmentsPerc * (this.bundlesTotal - this.bundlesLeft);
    const thisSegment: number = segmentsPerc * progress;
    const percentage: number = previousPerc + thisSegment;

    if (!isNaN(percentage) && this.progressValue < percentage) {
      this.progressValue = percentage;
    }

    if (this.loadingProgressText) {
      this.loadingProgressText.innerHTML = this.formatProgress(
        this.progressValue
      );
    }
    if (this.loadingProgressBar) {
      this.loadingProgressBar.style.width = this.formatProgress(
        this.progressValue
      );
    }
  }
}
