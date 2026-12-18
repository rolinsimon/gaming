import gsap from 'gsap';

/**
 * Execute a list of promises in sequence
 *
 * @param funcs - List of functions that return promises to execute
 *
 * How is it different from Promise.all? Each promise in the
 * list will not execute until the previous one has resolved
 *
 * @example
 * ```
 * await promiseChain([
 *    () => promiseWrap(() => console.log(`3`)),
 *    () => promiseDelay(1), // wait a sec
 *    () => promiseWrap(() => console.log(`2`)),
 *    () => promiseDelay(1), // wait a sec
 *    () => promiseWrap(() => console.log(`1`)),
 *    () => promiseDelay(1), // wait a sec
 *    () => promiseWrap(() => console.log(`Done!`)),
 * ])
 * ```
 */
const promiseChain = async (
  funcs: (() => Promise<unknown>)[]
): Promise<unknown> => {
  return funcs.reduce(
    async (prev: Promise<unknown[]>, next: () => Promise<unknown>) => {
      const chain = await prev;
      const current = await next();
      return [...chain, current];
    },
    Promise.resolve([])
  );
};

/**
 * Create a set of promises that will execute in parallel
 *
 * @param funcs - List of functions that return promises to execute
 *
 * How is it different from Promise.all? Since it accepts a list of
 * functions instead of a list of promises, this can be used to
 * dynamically build the list beforehand and be assured that the
 * promises are being executed at once
 *
 * @example
 * ```
 * const promisefuncs = [];
 * if (condition1) {
 *   promisefuncs.push(() => fadeOut(target1, 0.5));
 * }
 * if (condition2) {
 *   promisefuncs.push(() => fadeIn(target2, 0.5));
 * }
 * await promiseSet(promisefuncs);
 * ```
 */
const promiseSet = async (funcs: (() => Promise<unknown>)[]): Promise<void> => {
  await Promise.all(funcs.map((func) => func()));
};

/**
 * Convenience method to execute a non-promise function as a promise
 *
 * @param func - function to execute as a promise
 */
const promiseWrap = async (func: () => unknown): Promise<void> => {
  return new Promise((resolve: () => void) => {
    func();
    resolve();
  });
};

/**
 * Convenience method to wait a specific amount of time before resolving
 *
 * This function uses gsap, if the gsap timeline playback speed is changed,
 * so will the effective delay given to this function
 *
 * @param delay - delay in seconds
 */
const promiseDelay = async (delay: number): Promise<void> => {
  return new Promise((resolve: (value: void) => void) => {
    gsap.delayedCall(delay, () => resolve());
  });
};

/**
 * Create a group of promises that can be handled together and
 * aborted if necessary. Useful for building and managing a
 * sequence of animations or other timed events
 */
class AbortGroup {
  protected aborted = false;
  protected onAbort?: () => void;

  /**
   * @param onAbort - Callback to execute when the group is aborted
   */
  constructor(onAbort?: () => void) {
    this.onAbort = onAbort;
  }

  /**
   * Abort group
   */
  public abort() {
    this.aborted = true;
    if (this.onAbort) {
      this.onAbort();
    }
  }

  /**
   * Create a chain of promises that will execute in sequence
   *
   * If the group is aborted, the chain will stop executing, their
   * resolve and reject functions will not be called
   *
   * @param funcs - The list of functions that return promises
   */
  public async chain(funcs: (() => Promise<void>)[]): Promise<void[]> {
    const results: void[] = [];
    await new Promise<void>((resolve) => {
      const execute = async () => {
        if (this.aborted) {
          return;
        }
        for (const func of funcs) {
          if (this.aborted) {
            return;
          }
          results.push(await func());
        }
        return resolve();
      };
      return execute();
    });
    return results;
  }

  /**
   * Create a set of promises that will execute in parallel
   *
   * This will execute immediately if it is reached in sequence, so even
   * if the group is aborted, the promise will have already resolved.
   * It will not execute if the group is aborted before it is reached
   *
   * @param funcs -  The list of functions that return promises
   */
  public async set(funcs: (() => Promise<unknown>)[]): Promise<void> {
    return promiseSet(funcs);
  }

  /**
   * Convenience method to execute a non-promise function as a promise
   *
   * This will execute immediately if it is reached in sequence, so even
   * if the group is aborted, the promise will have already resolved.
   * It will not execute if the group is aborted before it is reached
   *
   * @param func - function to execute as a promise
   */
  public async wrap(func: () => unknown): Promise<void> {
    return promiseWrap(func);
  }

  /**
   * Convenience method to wait a specific amount of time before resolving
   *
   * This function uses gsap, if the gsap timeline playback speed is changed, so will the effective delay given to this function
   *
   * @param delay - Delay in seconds
   */
  public async delay(delay: number): Promise<void> {
    return new Promise((resolve) => {
      if (this.aborted) return;
      gsap.delayedCall(delay, () => {
        if (this.aborted) {
          return;
        } else {
          return resolve();
        }
      });
    });
  }
}

export { promiseChain, promiseSet, promiseWrap, promiseDelay, AbortGroup };
