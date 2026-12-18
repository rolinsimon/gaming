abstract class AbstractSetup {
  public abstract registerClasses(): void;
  public abstract registerServices(): Promise<void>;
  public abstract registerComms(): void;
  public abstract registerComponents(): void;
  public abstract registerAssets(): void;
  public abstract registerAudio(): Promise<void>;
  public abstract registerBuyBonus(): void;
  public abstract registerAutoplay(): void;
  public abstract registerSpinBehavior(): void;
  public abstract registerStates(): void;
  public abstract registerDebug(): void;
  public abstract connect(): void;
  public abstract preloadComplete(): Promise<void>;
}

export class BaseSetup<T extends object = object> implements AbstractSetup {
  protected options: T;

  constructor(options?: T) {
    this.options = options;
  }

  public registerClasses(): void {
    // ..
  }
  public async registerServices(): Promise<void> {
    await Promise.resolve();
  }
  public registerComms(): void {
    // ..
  }
  public registerComponents(): void {
    // ..
  }
  public registerAssets(): void {
    // ..
  }
  public registerAudio(): Promise<void> {
    return Promise.resolve();
  }
  public registerBuyBonus(): void {
    // ..
  }
  public registerSpinBehavior(): void {
    // ..
  }
  public registerAutoplay(): void {
    // ..
  }
  public registerStates(): void {
    // ..
  }
  public registerDebug(): void {
    // ..
  }
  public connect(): void {
    // ..
  }
  public async preloadComplete(): Promise<void> {
    await Promise.resolve();
  }
}
