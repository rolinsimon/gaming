import gsap from 'gsap';

import { PreloaderComponent } from '@kumu/components/preloader/preloader-component';
import { EventsService } from '@kumu/services/events/events-service';
import { AssetLoaderEvent } from '@kumu/services/services-enums';
import { limitToRange, renderTemplate } from '@kumu/utils';

import hsPreloaderTemplate from '@hacksaw/components/preloader/hs-preloader.html.ejs';
import { registry } from '@kumu/registry/registry';

export class HacksawPreloaderComponent extends PreloaderComponent {
  protected progressValue: number = 0;

  public async init(): Promise<void> {
    this.eventsService = registry.getService(EventsService);

    const preloader = renderTemplate(hsPreloaderTemplate, {});
    document.body.insertAdjacentHTML('beforeend', preloader);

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