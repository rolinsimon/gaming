import audioSpritesConfig from '@assets/audio/audio-sprite';
import { ChompHSCasinoWagerResponseParser } from '@game/comms/parser/hacksaw/chomp-hs-casino-wager-response-parser';
import {
  bigWinAtlasAlias,
  bigWinSkeletonAlias,
  bigWinTextureAlias,
} from '@game/components/chomp-big-win-spine';
import {
  ChompFsSpinePopup,
  fsAwardAtlasAlias,
  fsAwardSkeletonAlias,
  fsAwardTextureAlias,
} from '@game/components/chomp-fs-spine-popup';
import { ChompPixiPopupContent } from '@game/components/chomp-pixi-popup-content';
import { ChompWinCeremony } from '@game/components/chomp-win-ceremony';
import { ChompHsForceDebugContent } from '@game/debug/kms/debug-tool/chomp-hs-force-debug-content';
import { ChompSymbolIdMap } from '@game/setup/hacksaw/chomp-hs-symbol-map';
import { gameReelsProps } from '@game/setup/props/chomp-reels-props';
import { chompStates, ChompStates } from '@game/states/states';
import {
  HacksawCasinoEventsService,
  hsBuyBonusSettings,
} from '@hacksaw/services/events/hs-casino-events-service';
import { HtmlPopupContainerComponent } from '@kumu/components/html/popup/html-popup-container-component';
import { PixiPopupCarouselContent } from '@kumu/components/pixi/popup/pixi-popup-carousel-content';
import { PixiPopupContainerComponent } from '@kumu/components/pixi/popup/pixi-popup-container-component';
import { ReelsComponent } from '@kumu/components/reels/reels-component';
import { KumuDebugContents, KumuPopups } from '@kumu/core-enums';
import { registry } from '@kumu/registry/registry';
import { AssetService } from '@kumu/services/assets/asset-service';
import { AudioService } from '@kumu/services/audio/audio-service';
import { CommsService } from '@kumu/services/comms/comms-service';
import { ScenarioWagerRequestParser } from '@kumu/services/comms/parser/request/scenario-wager-request-parser';
import { ScenarioResponseParser } from '@kumu/services/comms/parser/response/aloha/scenario-response-parser';
import { KmsDelegatingProtocol } from '@kumu/services/comms/protocol/kms-protocol';
import { IKmsMockLibrary } from '@kumu/services/comms/protocol/kms/kms-types';
import { DebugToolService } from '@kumu/services/debug-tool/debug-tool-service';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { BuyBonusFeature } from '@kumu/services/services-interfaces';
import { StateService } from '@kumu/services/state/state-service';
import { BaseSetup } from '@kumu/setup/base-setup';

import { ChompHacksawCasinoInitResponseParser } from '@game/comms/parser/hacksaw/chomp-hs-casino-init-response-parser';
import { KmsMocksFactory } from '@kumu/components/debug-tool/content/kms-mocks-factory';
import { CoreLayer, LayerService } from '@kumu/services/layer/layer-service';
import { LocalisationService } from '@kumu/services/localisation/localisation-service';
import { SoundSpriteDefinitions } from 'howler';
import { audioTrackMap } from './audio/audio-track-map';
import { TikiMusics, TikiSFX } from './audio/chomp-audio-enums';
import { hsDebugForcerScenario } from './hacksaw/chomp-hs-debug-forcer-scenario';
import { nonWinningReels } from './non-winning-reels';

export class ChompSetup extends BaseSetup {
  public registerClasses(): void {
    registry.replaceClass(KumuPopups.INTRO, PixiPopupCarouselContent);
    registry.replaceClass(KumuPopups.START_FREE_SPINS, ChompPixiPopupContent);
    registry.replaceClass(KumuPopups.END_FREE_SPINS, ChompPixiPopupContent);
    registry.replaceClass(KumuPopups.EXTRA_FREE_SPINS, ChompPixiPopupContent);
    registry.replaceClass(KumuPopups.MAX_WHEEL_WIN, ChompPixiPopupContent);
    registry.addClass(KumuPopups.GAMBLE_CHOICE, ChompPixiPopupContent);
    registry.replaceClass(KumuPopups.MAX_WIN, ChompFsSpinePopup);
    if (__DEBUG__ || __STAGING__) {
      registry.removeClass(KumuDebugContents.FORCE);
      registry.addClass(KumuDebugContents.FORCE, ChompHsForceDebugContent);
    }
  }

  public registerComms(): void {
    const comms = registry.getService(CommsService);
    comms.addResponseParsers(
      new ChompHacksawCasinoInitResponseParser(ChompSymbolIdMap),
    );
    comms.addResponseParsers(new ChompHSCasinoWagerResponseParser());

    if (__KMS__) {
      comms.setProtocol(new KmsDelegatingProtocol(comms.getProtocol()));
      comms.removeRequestParsers(ScenarioWagerRequestParser);
      comms.removeResponseParsers(ScenarioResponseParser);
    }
  }

  public registerComponents(): void {
    registry.addComponent(new PixiPopupContainerComponent());
    registry.removeComponent(HtmlPopupContainerComponent);
    registry.replaceComponent(new ReelsComponent(gameReelsProps));
    registry.addComponent(new ChompWinCeremony(), 'main');

    const layers = registry.getService(LayerService);
    layers.getLayer(CoreLayer.REELS).visible = false;

    const reelComponent = registry.getComponent(ReelsComponent);
    reelComponent.setNonWinningReels(nonWinningReels);
  }

  public registerAssets(): void {
    const assetService = registry.getService(AssetService);
    const pixiAssets = [
      {
        name: 'static-symbols',
        alias: 'static-symbols',
        src: assetService.atlasSrc('static-symbols'),
      },
      assetService.pixiImageSrc('intro-belt'),
      assetService.pixiImageSrc('intro-chilly'),
      assetService.pixiImageSrc('intro-chomp'),
      assetService.pixiImageSrc('preloader-game-logo'),
      {
        alias: fsAwardSkeletonAlias,
        src: assetService.spineSrc('tiki-board/fs_award.json'),
      },
      {
        alias: fsAwardAtlasAlias,
        src: assetService.spineSrc('tiki-board/fs_award.atlas'),
      },
      {
        alias: fsAwardTextureAlias,
        src: assetService.spineSrc('tiki-board/fs_award.png'),
      },
      {
        alias: bigWinSkeletonAlias,
        src: assetService.spineSrc('big_wins/tiki_bigwin.json'),
      },
      {
        alias: bigWinAtlasAlias,
        src: assetService.spineSrc('big_wins/tiki_bigwin.atlas'),
      },
      {
        alias: bigWinTextureAlias,
        src: assetService.spineSrc('big_wins/tiki_bigwin.png'),
      },
      {
        alias: 'crashalike',
        src: assetService.fontSrc('crashalike', 'ttf'),
      },
    ];

    const language = registry.getService(LocalisationService).localeString;
    assetService.registerFontByLanguage({
      'ja-JP': 'NotoSansJaJP',
      'ko-KR': 'NotoSansKoKR',
      'th-TH': 'NotoSansThTH',
      'tr-TR': 'NotoSansTrTR',
      'zh-CN': 'NotoSansZhCN',
      'zh-TW': 'NotoSansZhTW',
      'ru-RU': 'fallback',
      'uk-UA': 'fallback',
      'vi-VN': 'fallback',
    });
    const fontByLanguage = assetService.getFontByLanguage();
    if (Object.keys(fontByLanguage).includes(language)) {
      pixiAssets.push({
        alias: fontByLanguage[language],
        src: assetService.fontSrc(fontByLanguage[language], 'ttf'),
      });
    }
    assetService.loader.registerPixiAssets('main', pixiAssets);
  }

  public registerBuyBonus(): void {
    const assets = registry.getService(AssetService);
    const buyBonusConfig: hsBuyBonusSettings[] = [
      {
        bonusGameId: 'mod_bonus',
        name: 'bonus_mod',
        description: 'bonus_mod_desc',
        volatility: 'medium',
        image: assets.imageSrc('buybonus/bonus-hunt'),
        betCostMultiplier: '3',
      },
      {
        bonusGameId: 'fs',
        name: 'feature_1',
        description: 'feature_1_desc',
        volatility: 'medium',
        image: assets.imageSrc('buybonus/big-um-eat'),
        betCostMultiplier: '80',
      },
      // {
      //   bonusGameId: 'fs_2',
      //   name: 'feature_2',
      //   description: 'feature_2_desc',
      //   volatility: 'medium',
      //   image: assets.imageSrc('buybonus/fruit-smoothy'),
      //   betCostMultiplier: '250',
      // },
      {
        bonusGameId: 'fs_3',
        name: 'feature_3',
        description: 'feature_3_desc',
        volatility: 'medium',
        image: assets.imageSrc('buybonus/extra-spicy'),
        betCostMultiplier: '250',
      },
      {
        bonusGameId: 'fs_4',
        name: 'feature_4',
        description: 'feature_4_desc',
        volatility: 'medium',
        image: assets.imageSrc('buybonus/inferno'),
        betCostMultiplier: '250',
      },
    ];

    registry
      .getService(GameSettingsService)
      .getBuyBonus()
      .setGameBonuses(buyBonusConfig as BuyBonusFeature[]);

    if (__KMS__) {
      return;
    }

    registry.getService(HacksawCasinoEventsService).registerUiCustomSettings([
      { type: 'SuperTurbo', settings: { available: true } },
      {
        type: 'FeatureBuy',
        settings: { items: buyBonusConfig },
      },
    ]);
  }

  public registerSpinBehavior(): void {
    if (!__KMS__) {
      return;
    }

    const gameSettings = registry.getService(GameSettingsService);
    const financial = gameSettings.getFinancial();
    financial.setBetValues([1, 2, 5, 10]);
    financial.setCoinValues([0.1]);
    financial.setBalance(1_000_000);

    const spinBehavior = gameSettings.getSpinBehavior();
    spinBehavior.registerSkipAuthorisation(true);
    spinBehavior.registerTurboAuthorisation(true);
    spinBehavior.registerSuperTurboAuthorisation(true);
  }

  public registerAutoplay(): void {
    if (!__KMS__) {
      return;
    }

    registry
      .getService(GameSettingsService)
      .getAutoplay()
      .setAmountsAutoplay([10, 25, 50, 100]);
  }

  public registerStates(): void {
    registry
      .getService(StateService)
      .addStates(...chompStates)
      .start(ChompStates.CHOMP_INIT);
  }

  public registerDebug(): void {
    if (!(__DEBUG__ || __STAGING__)) {
      return;
    }
    const debugService = registry.getService(DebugToolService);
    debugService.registerLocalScenario(hsDebugForcerScenario);

    if (__KMS__) {
      const mockFactoryClass = registry.getClass(
        KumuDebugContents.KMS_MOCK_FACTORY,
      );
      new mockFactoryClass(gameReelsProps) as KmsMocksFactory;

      void import('@game/debug/kms/chomp-kms-mocks')
        .then(({ chompKmsMockLibrary }) => {
          this.registerChompKmsMocks(chompKmsMockLibrary);
        })
        .catch((error: unknown) => {
          console.error('[KMS] Failed to register Chomp mocks', error);
        });
    }
  }

  protected registerChompKmsMocks(library: IKmsMockLibrary): void {
    const debugTool = registry.getService(DebugToolService);
    debugTool.registerKmsMocks(library);
    if (debugTool.getActiveKmsMock() === undefined && library.mocks[0]) {
      debugTool.setActiveKmsMock(library.mocks[0].id);
    }
  }

  public async registerAudio(): Promise<void> {
    const assetService = registry.getService(AssetService);
    const audioService = registry.getService(AudioService);

    if (__DEBUG__ || __STAGING__) {
      const debugToolService = registry.getService(DebugToolService);
      const fileFound =
        await debugToolService.loadCustomAudioFile(audioTrackMap);
      if (fileFound === true) {
        return;
      }
    }

    assetService.loader.registerAudioSprites({
      src: [assetService.audioSrc('audio-sprite')],
      sprite: audioSpritesConfig as unknown as SoundSpriteDefinitions,
    });
    audioService.registersMapAudioTracks(
      audioTrackMap,
      Object.keys(audioSpritesConfig),
      'ChompMusics',
      Object.keys(TikiMusics),
      Object.values(TikiMusics),
      'ChompSFX',
      Object.keys(TikiSFX),
      Object.values(TikiSFX),
    );

    return Promise.resolve();
  }
}
