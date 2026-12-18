// Load the Babylon barrel first so ShaderStore chunks share one singleton
// with Engine (Vite can otherwise split deep imports and skip shader compile).
import '@babylonjs/core';

import { Engine } from '@babylonjs/core/Engines/engine';
import { Logger } from '@babylonjs/core/Misc/logger';

import { AlohaContainer } from '@kumu/core-enums';
import { Log } from '@kumu/utils';

export class EngineCreator {
  static engine: Engine;
  static canvas: HTMLCanvasElement;

  static create(): Engine {
    Logger.LogLevels = Logger.NoneLogLevel;

    const container = document.getElementById(AlohaContainer.aloha3D);
    if (!container) {
      Log.throw(
        `[EngineCreator] Missing 3D container '${AlohaContainer.aloha3D}'`
      );
    }

    const canvas = document.createElement('canvas');
    canvas.id = 'd3-canvas';
    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.margin = '0';
    canvas.style.padding = '0';
    canvas.style.overflow = 'hidden';
    canvas.style.outline = 'none';
    container.appendChild(canvas);

    const engine = new Engine(canvas, true, {
      antialias: true,
      preserveDrawingBuffer: false,
      stencil: false,
    });
    engine.enableOfflineSupport = false;

    EngineCreator.engine = engine;
    EngineCreator.canvas = canvas;

    window.addEventListener('resize', () => {
      EngineCreator.resize();
    });
    window.addEventListener('orientationchange', () => {
      setTimeout(() => {
        EngineCreator.resize();
      }, 100);
    });

    EngineCreator.resize();
    return engine;
  }

  static resize(): void {
    EngineCreator.engine?.resize();
  }
}
