import { Core } from '@kumu/core';
import { registry } from '@kumu/registry/registry';
import { CoreSetup } from '@kumu/setup/core-setup';

import { HacksawSetup } from '@hacksaw/hacksaw-setup';
import { HacksawCasinoEventsService } from '@hacksaw/services/events/hs-casino-events-service';
import { pollForHacksawCasino } from '@hacksaw/utils/poll-for-hs-casino';

import { Chomp3DSetup } from '@3d/setup/chomp-3d-setup';
import { ChompSetup } from '@game/setup/chomp-setup';

import '@assets/css/styles.css';

if (import.meta.env.DEV) {
  const NativePromise = (async () => {})().constructor as PromiseConstructor;
  if (
    (globalThis as { Promise: PromiseConstructor }).Promise !== NativePromise
  ) {
    (globalThis as { Promise: PromiseConstructor }).Promise = NativePromise;
  }
}

const kumu = new Core();

const coreSetup = new CoreSetup({
  gameCanvasProps: {
    size: { width: 128 * 7, height: 128 * 6 },
    headless: false,
    transparent: true,
  },
});

if (__KMS__) {
  document.getElementById('loading-container')?.remove();
  kumu.init(coreSetup, new ChompSetup(), new Chomp3DSetup());
} else {
  pollForHacksawCasino().then((hacksawCasino) => {
    registry.addService(new HacksawCasinoEventsService());
    const channel = hacksawCasino?.PubSub?.getChannel('casino');
    channel.publish('gameReady');
    channel.subscribe('initGame', () => {
      kumu.init(
        coreSetup,
        new ChompSetup(),
        new Chomp3DSetup(),
        new HacksawSetup()
      );
    });
  });
}
