import { defaultCoreProps } from '@kumu/core-enums';
import { CoreProps } from '@kumu/core-interfaces';
import { AssetService } from '@kumu/services/assets/asset-service';
import { EventsService } from '@kumu/services/events/events-service';
import { BaseSetup } from '@kumu/setup/base-setup';
import { deepMerge, promiseChain } from '@kumu/utils';
import { registry } from '@kumu/registry/registry';

/**
 * The Core class is responsible for the initialisation of
 * the game and all the default functionalities through Classes,
 * Services and Components etc.
 */
export class Core {
  protected properties: CoreProps;
  protected setupClasses: BaseSetup[];
  protected assetService: AssetService;
  protected events: EventsService;

  constructor(props?: Partial<CoreProps>) {
    this.properties = deepMerge({}, defaultCoreProps, props);
    this.setupClasses = [];
    this.events = new EventsService();
    registry.addService(this.events);
  }

  /**
   * This init function is the main entry point to the game
   * and will begin the instantiation process of all the
   * required pieces that make up the full picture.
   *
   * It ensures that everything is initialised in the correct
   * order so that there are no overlaps or conflicts.
   *
   * It accepts a list of setup classes that are designed to
   * facilitate this process. Each setup class has specific
   * functions as to where to register the various pieces of
   * the puzzle.
   *
   * @param setupClasses - The list of setup classes
   */
  public async init(...setupClasses: BaseSetup[]): Promise<void> {
    this.setupClasses = setupClasses;

    this.initClasses();
    await this.initServices();
    this.initComms();

    if (this.properties.headless) {
      await this.initHeadlessMode();
    } else {
      await this.initDefaultMode();
    }
    if (__DEBUG__ || __STAGING__) {
      this.initDebug();
    }
  }

  /**
   * Initialise in headless mode (no game rendered to screen)
   * Designed to faciliate integration / server comms
   */
  protected async initHeadlessMode(): Promise<void> {
    await this.initConnection();
  }

  /**
   * Initialise various pieces of the puzzle. Layers,
   * Components, Assets, Audio, States etc
   */
  protected async initDefaultMode(): Promise<void> {
    this.initComponents();
    this.initAssets();
    await this.initGameSettings();
    this.initStates();

    await this.initConnection();

    const assetService = registry.getService(AssetService);
    await assetService.loader.signPixiManifest();

    this.setupClasses.forEach((setup: BaseSetup) => {
      void setup.preloadComplete();
    });
  }

  protected initClasses(): void {
    this.setupClasses.forEach((setup: BaseSetup) => {
      setup.registerClasses();
    });
  }

  protected async initServices(): Promise<void> {
    await promiseChain(
      this.setupClasses.map(
        (setup: BaseSetup) => () => setup.registerServices()
      )
    );
    await registry.initServices();
  }

  protected initComms(): void {
    this.setupClasses.forEach((setup: BaseSetup) => setup.registerComms());
  }

  protected initComponents(): void {
    this.setupClasses.forEach((setup: BaseSetup) => setup.registerComponents());
    registry.initComponents();
  }

  protected initAssets(): void {
    this.setupClasses.forEach((setup: BaseSetup) => setup.registerAssets());
  }

  protected async initGameSettings(): Promise<void> {
    for (const setup of this.setupClasses) {
      await setup.registerAudio();
      setup.registerBuyBonus();
      setup.registerAutoplay();
      setup.registerSpinBehavior();
    }
  }

  protected initStates(): void {
    this.setupClasses.forEach((setup: BaseSetup) => setup.registerStates());
  }

  protected initDebug(): void {
    this.setupClasses.forEach((setup: BaseSetup) => setup.registerDebug());
  }

  protected async initConnection(): Promise<void> {
    await Promise.all(this.setupClasses.map((setup) => setup.connect()));
  }
}
