import { UIComponent } from '@kumu/components/html/ui/ui-component';
import { ReelsComponent } from '@kumu/components/reels/reels-component';
import { KumuReelType } from '@kumu/components/reels/reels-props';
import { AlohaContainer } from '@kumu/core-enums';
import { registry } from '@kumu/registry/registry';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import {
  AssetLoaderEvent,
  GameSettingCookiesName,
} from '@kumu/services/services-enums';
import { IStateProps } from '@kumu/services/services-interfaces';
import { State } from '@kumu/services/state/state';
import { randomRangeInt } from '@kumu/utils';

export class InitState extends State {
  constructor(props: IStateProps) {
    super(props);
    this.eventsService.router.once(AssetLoaderEvent.onLoadComplete, () =>
      this.applyNonWinningSymbols(),
    );
  }
  public async onEnter(): Promise<void> {
    const gameSettingsService = registry.getService(GameSettingsService);
    const shouldSkipIntro =
      gameSettingsService.getSetting(GameSettingCookiesName.skipIntro) ===
      'true';
    if (shouldSkipIntro) {
      this.scheduleSkipIntro();
    } else {
      this.scheduleShowIntroPopup();
    }
  }

  protected scheduleShowIntroPopup(): void {
    this.eventsService.router.once(
      AssetLoaderEvent.onLoadComplete,
      async () => {
        if (registry.hasComponent(UIComponent)) {
          const ui = registry.getComponent(UIComponent);
          ui.hide();
          ui.hideUiButtonsAndTexts(0, 0);
        }
        this.complete();
      },
    );
  }

  protected scheduleSkipIntro(): void {
    this.eventsService.router.once(
      AssetLoaderEvent.onLoadComplete,
      async () => {
        if (registry.hasComponent(UIComponent)) {
          const ui = registry.getComponent(UIComponent);
          ui.hide();
          ui.hideUiButtonsAndTexts(0, 0);
        }
        await this.animationAdapter.sceneSkipGameIntro();
        const container3D = document.getElementById(
          AlohaContainer.aloha3D,
        ) as HTMLDivElement;
        if (container3D) {
          container3D.style.pointerEvents = 'auto';
        }
        return this.skip();
      },
    );
  }

  protected applyNonWinningSymbols(): void {
    const reels = registry.getComponent(ReelsComponent);
    const nonWinningReels = reels.getNonWinningReels();
    const rndInt = randomRangeInt(0, nonWinningReels.length - 1);
    const nonWinningReel = nonWinningReels[rndInt];
    const symbols: string[][] = [
      ...nonWinningReel[KumuReelType.BoosterBeltReel],
      ...nonWinningReel[KumuReelType.StandardReel],
    ];
    reels.setSymbols(symbols);
  }
}
