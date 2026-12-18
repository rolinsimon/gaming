import { urlParamNames } from '@kumu/core-enums';

export class Log {
  public static color = {
    info: '#aaaaaa',
    debug: '#2266cc',
    warn: '#ff6633',
    error: '#ff3333',
    dev: '#000000',
    bgDev: '#2774f0',
    borderDev: '#003180',
    soundDev: '#1ce993',
    eventDev: '#d8db0a',
    loadingDev: '#be00b5',
  };
  public static colorLocation: Map<
    string,
    { font: string; bg: string; border: string }
  > = new Map();
  public static devColors = [
    { font: '#000000', bg: '#2774f0', border: '#003180' },
    { font: '#000000', bg: '#7427f0', border: '#2d0080' },
    { font: '#000000', bg: '#3bcc78', border: '#00b11d' },
    { font: '#000000', bg: '#d34ad8', border: '#7c0080' },
    { font: '#000000', bg: '#e480ba', border: '#b10099' },
    { font: '#000000', bg: '#b2ca5c', border: '#d1d400' },
    { font: '#000000', bg: '#e48091', border: '#b1003b' },
    { font: '#000000', bg: '#7ff867', border: '#2b8302' },
  ];
  public static devIndex: number = 0;
  public static searchParam = new URLSearchParams(window.location.search);
  public static timingEvents: Map<string, number | undefined> = new Map();

  private static shouldLog(): boolean {
    return __DEBUG__ || __STAGING__ || __ENABLE_LOGS__;
  }

  public static i(message: string, ...vars: unknown[]): void {
    Log.o(Log.color.info, message, '', ...vars);
  }

  public static d(message: string, ...vars: unknown[]): void {
    Log.o(Log.color.debug, message, 'font-weight:bold', ...vars);
  }

  public static e(message: string, ...vars: unknown[]): void {
    Log.o(Log.color.error, message, 'font-weight:bold', ...vars);
  }

  public static sounds(message: string, ...vars: unknown[]): void {
    if (!__DEBUG__) {
      return;
    }
    if (Log.searchParam.has(urlParamNames.debugSounds)) {
      Log.o(Log.color.soundDev, message, 'font-weight:bold', ...vars);
    }
  }

  public static events(message: string, ...vars: unknown[]): void {
    if (!__DEBUG__) {
      return;
    }
    if (Log.searchParam.has('debugEvents')) {
      const debugEvents = Log.searchParam.get(urlParamNames.debugEvents);
      if (debugEvents === '') {
        Log.o(Log.color.eventDev, message, 'font-weight:bold', ...vars);
      } else {
        (vars as []).forEach((name: string) => {
          if (debugEvents.includes(name)) {
            Log.o(Log.color.eventDev, message, 'font-weight:bold', ...vars);
          }
        });
      }
    }
  }

  public static loading(message: string, ...vars: unknown[]): void {
    if (!__DEBUG__) {
      return;
    }
    if (Log.searchParam.has(urlParamNames.debugLoading)) {
      Log.o(Log.color.loadingDev, message, 'font-weight:bold', ...vars);
    }
  }

  public static dev(...vars: unknown[]): void {
    if (!__DEBUG__) {
      return;
    }
    let errlocation = new Error().stack
      .split('at ')[2]
      .split(' (')[0]
      .split('?')[0];
    const path = errlocation.split('/');
    if (path.length > 0) {
      errlocation = path[path.length - 1];
    }
    if (errlocation.includes('.ts')) {
      const errlocationPromise = new Error().stack
        .split('at ')[4]
        .split(' (')[0]
        .split('?')[0];
      const pathPromise = errlocationPromise.split('/');
      if (path.length > 0) {
        errlocation = pathPromise[pathPromise.length - 1];
      }
    }

    let colLocation;
    if (this.colorLocation.has(errlocation)) {
      colLocation = this.colorLocation.get(errlocation);
    } else {
      if (this.devIndex >= this.devColors.length) {
        this.devIndex = 0;
      }
      colLocation = this.devColors[this.devIndex];
      this.colorLocation.set(errlocation, colLocation);
      this.devIndex++;
    }
    Log.o(
      colLocation.font,
      `[dev][${errlocation}] `,
      `font-weight:bold;background-color:${colLocation.bg};border:2px solid ${colLocation.border}`,
      ...vars,
      '\n',
    );
  }

  public static c(color: string, message: string, ...vars: unknown[]): void {
    Log.o(color, message, 'font-weight:bold', ...vars);
  }

  public static w(message: string, ...vars: unknown[]): void {
    if (Log.shouldLog()) {
      console.warn(
        `%c` + `[${Log.dateStr()}] ${message}`,
        `color: ${Log.color.warn}; font-weight:bold`,
        ...vars,
      );
    }
  }

  public static throw(message: string, errorCode: number | string = -1): void {
    throw new Error(`Code ${errorCode}: ${message}`);
  }

  private static o(
    color: string,
    message: string,
    extraFormatting: string,
    ...vars: unknown[]
  ): void {
    if (Log.shouldLog()) {
      console.log(
        `%c` + `[${Log.dateStr()}] ${message}`,
        `color: ${color}; ${extraFormatting}`,
        ...vars,
      );
    }
  }

  private static dateStr(): string {
    const date = new Date();
    const dateFormatted =
      ('0' + date.getHours()).slice(-2) +
      ':' +
      ('0' + date.getMinutes()).slice(-2) +
      ':' +
      ('0' + date.getSeconds()).slice(-2) +
      ' ' +
      ('000' + date.getMilliseconds()).slice(-3);
    return dateFormatted;
  }
}
