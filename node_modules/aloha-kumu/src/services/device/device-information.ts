import * as UAParser from 'ua-parser-js';

export type Platform = 'ios' | 'android' | 'desktop';

interface UAParserResult {
  browser: {
    name?: string;
    version?: string;
  };
  device: {
    type?: string;
    model?: string;
    vendor?: string;
  };
  os: {
    name?: string;
    version?: string;
  };
}

export class DeviceInformation {
  private parserResult: UAParserResult;

  constructor() {
    const parser = new UAParser.UAParser(navigator.userAgent);
    this.parserResult = parser.getResult();
  }

  public isDesktop(): boolean {
    return this.parserResult.device.type === 'desktop';
  }

  public isTablet(): boolean {
    return this.parserResult.device.type === 'tablet';
  }

  public isMobile(): boolean {
    return this.parserResult.device.type === 'mobile';
  }

  public isIOS(): boolean {
    return this.parserResult.os.name === 'iOS';
  }

  public isAndroid(): boolean {
    return this.parserResult.os.name === 'Android';
  }

  /**
   * iPadOS Safari in desktop mode reports itself as a Mac; touch support is
   * what gives it away.
   */
  public getPlatform(): Platform {
    const osName = this.parserResult.os.name;
    if (osName === 'iOS') return 'ios';
    if (
      (osName === 'macOS' || osName === 'Mac OS') &&
      typeof navigator !== 'undefined' &&
      navigator.maxTouchPoints > 1
    ) {
      return 'ios';
    }
    if (osName === 'Android') return 'android';
    return 'desktop';
  }

  public isWindowsMobile(): boolean {
    return (
      this.parserResult.os.name === 'Windows Mobile' ||
      this.parserResult.os.name === 'Windows Phone'
    );
  }

  public isChrome(): boolean {
    return (
      this.parserResult.browser.name?.toLowerCase().includes('chrome') ?? false
    );
  }

  public isSafari(): boolean {
    return (
      this.parserResult.browser.name === 'Mobile Safari' ||
      this.parserResult.browser.name === 'Safari'
    );
  }

  public isFirefox(): boolean {
    return (
      this.parserResult.browser.name === 'Firefox' ||
      this.parserResult.browser.name === 'Firefox Focus' ||
      this.parserResult.browser.name === 'Firefox Mobile'
    );
  }

  public isOpera(): boolean {
    return (
      this.parserResult.browser.name === 'Opera Mini iOS' ||
      this.parserResult.browser.name === 'Opera Mini' ||
      this.parserResult.browser.name === 'Opera Mobile' ||
      this.parserResult.browser.name === 'Opera'
    );
  }

  public isIE(): boolean {
    return (
      this.parserResult.browser.name === 'Internet Explorer' ||
      this.parserResult.browser.name === 'IE Mobile'
    );
  }

  public canFullScreen(): boolean {
    if ('mozFullScreenEnabled' in document) {
      return <boolean>document.mozFullScreenEnabled;
    } else if ('webkitFullscreenEnabled' in document) {
      return <boolean>document.webkitFullscreenEnabled;
    }
    return document.fullscreenEnabled;
  }

  public getOSVersion(): string {
    return this.parserResult.os.version ?? '';
  }
}
