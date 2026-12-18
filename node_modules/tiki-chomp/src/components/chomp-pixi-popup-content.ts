import { IKumuPopupPixiContentProps } from '@kumu/components/html/popup/popup-interfaces';
import { PixiPopupDefaultContent } from '@kumu/components/pixi/popup/pixi-popup-default-content';
import { IZoomInProps } from '@kumu/global/global-interfaces';
import { DeepPartial } from '@kumu/global/types/deep-partial';

/**
 * Spine popup whose backdrop fades in with the board's intro.
 * The base class only shows the overlay once the transition in has finished.
 */
export class ChompPixiPopupContent extends PixiPopupDefaultContent {
  private introEndsAt = 0;

  public async show(
    onHideCallback: () => void = () => {},
    props?: DeepPartial<IKumuPopupPixiContentProps>,
  ): Promise<void> {
    const shown = super.show(onHideCallback, props);
    const introSeconds = this.introSeconds();
    this.introEndsAt = performance.now() + introSeconds * 1000;
    void this.popupContainer.showOverlay({
      ...this.properties.showOverlayProps,
      duration: introSeconds,
      delay: 0,
      continue: false,
    });
    return shown;
  }

  /** The base call re-shows the overlay; let it finish on the intro's last frame. */
  protected onShowComplete(): void {
    const remaining = Math.max(
      0,
      (this.introEndsAt - performance.now()) / 1000,
    );
    this.properties.showOverlayProps = {
      ...this.properties.showOverlayProps,
      duration: remaining,
      delay: 0,
    };
    super.onShowComplete();
  }

  /** Longest Spine intro on the board, or the transition in when there is none. */
  private introSeconds(): number {
    const spineSeconds = this.spines.map(({ spine }) => {
      const entry = spine.state.getTrack(0);
      if (!entry) {
        return 0;
      }
      const speed = entry.timeScale * spine.state.timeScale;
      return speed > 0
        ? (entry.animationEnd - entry.animationStart) / speed
        : 0;
    });
    const { delay = 0, duration = 0 } = this.properties
      .transitionInProps as DeepPartial<IZoomInProps>;
    return Math.max(delay + duration, ...spineSeconds);
  }
}
