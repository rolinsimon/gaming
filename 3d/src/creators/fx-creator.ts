// declare const __DEBUG__: boolean;

import { ShaderCreator } from "./shader-creator";

// import { Mask } from "@3d/elements/Mask";
// import { Flowers } from "@3d/elements/Flowers";
// import { Catapult } from "@3d/elements/Catapult";
// import { MaskMultiplier } from "@3d/elements/MaskMultiplier";

// DEBUG
// import { AdvancedDynamicTexture } from '@babylonjs/gui/2D/advancedDynamicTexture';
// import { Button } from '@babylonjs/gui/2D/controls/button';
// import { Control } from '@babylonjs/gui/2D/controls/control';
// import { StackPanel } from '@babylonjs/gui/2D/controls/stackPanel';
// DEBUG END

export class FxCreator {
  static async create(): Promise<void> {
    // Debug
    // if (__DEBUG__) {
    // const debugGui = AdvancedDynamicTexture.CreateFullscreenUI('DebugUI');
    // const debugButtonsPanel = new StackPanel('debugButtonsPanel');
    // debugButtonsPanel.isVertical = false;
    // debugButtonsPanel.spacing = 8;
    // debugButtonsPanel.horizontalAlignment = Control.HORIZONTAL_ALIGNMENT_CENTER;
    // debugButtonsPanel.verticalAlignment = Control.VERTICAL_ALIGNMENT_TOP;
    // debugButtonsPanel.adaptWidthToChildren = true;
    // debugButtonsPanel.paddingTop = '20px';
    // debugGui.addControl(debugButtonsPanel);
    // const minusButton = Button.CreateSimpleButton('debugMinusButton', '-');
    // minusButton.color = 'white';
    // minusButton.onPointerUpObservable.add(() => {
    //   FxManager.onDebugMinus();
    // });
    // debugButtonsPanel.addControl(minusButton);
    // const debugValueText = new TextBlock('debugValueText', '0');
    // debugValueText.color = 'white';
    // debugButtonsPanel.addControl(debugValueText);
    // FxManager.debugValueText = debugValueText;
    // const plusButton = Button.CreateSimpleButton('debugPlusButton', '+');
    // plusButton.color = 'white';
    // plusButton.onPointerUpObservable.add(() => {
    //   FxManager.onDebugPlus();
    // });
    // debugButtonsPanel.addControl(plusButton);
    // const applyDebugUiResponsiveSizes = (): void => {
    //   const isMobile = window.innerWidth < 768;
    //   const buttonSizePx = isMobile ? 44 : 28;
    //   const buttonSize = `${buttonSizePx}px`;
    //   const fontSize = isMobile ? '24px' : '18px';
    //   minusButton.width = buttonSize;
    //   minusButton.height = buttonSize;
    //   minusButton.fontSize = fontSize;
    //   plusButton.width = buttonSize;
    //   plusButton.height = buttonSize;
    //   plusButton.fontSize = fontSize;
    //   debugValueText.width = isMobile ? '60px' : '40px';
    //   debugValueText.height = buttonSize;
    //   debugValueText.fontSize = fontSize;
    //   debugButtonsPanel.height = `${buttonSizePx + 20}px`;
    // };
    // FxManager.setDebugValue(SceneCreator.scene.environmentIntensity);
    // applyDebugUiResponsiveSizes();
    // window.addEventListener('resize', applyDebugUiResponsiveSizes);
    window.addEventListener("keydown", async (event) => {
      // console.log(event.keyCode);
      // Q
      // if (event.keyCode === 81) {
      //   ShaderCreator.setNight(!ShaderCreator.isNight);
      // }
      // W
      // if (event.keyCode === 87) {
      //   maxWinWheelScenario({
      //     prizeMultiplier: 100,
      //     prizes: [5, -2, 10, 250, 50, 500, 100, 200, 25, 1000],
      //     resultIndex: 8,
      //     sectorCount: 10,
      //     isFirstSpin: true,
      //   });
      // }
      // E
      // if (event.keyCode === 69) {
      //   gambleWheelScenario({ isGambleWin: truer });
      // }
      // R
      // if (event.keyCode === 82) {
      // }
      // // T
      // if (event.keyCode === 84) {
      // }
      // // Y
      // if (event.keyCode === 89) {
      // }
      // // U
      // if (event.keyCode === 85) {
      // }
      // // N
      if (event.keyCode === 78) {
        ShaderCreator.setNight(!ShaderCreator.isNight);
      }
    });
  }

  // DEBUG
  // static onDebugMinus(): void {
  //   SceneCreator.scene.environmentIntensity -= 0.1;

  //   SceneCreator.scene.environmentIntensity =
  //     Math.round(SceneCreator.scene.environmentIntensity * 10) / 10;

  //   FxManager.setDebugValue(SceneCreator.scene.environmentIntensity);
  // }

  // static onDebugPlus(): void {
  //   SceneCreator.scene.environmentIntensity += 0.1;

  //   SceneCreator.scene.environmentIntensity =
  //     Math.round(SceneCreator.scene.environmentIntensity * 10) / 10;

  //   FxManager.setDebugValue(SceneCreator.scene.environmentIntensity);
  // }

  // static setDebugValue(value: string | number): void {
  //   if (FxManager.debugValueText) {
  //     FxManager.debugValueText.text = String(value);
  //   }
  // }

  // DEBUG END

  // SYMBOL RENDERING

  // static saveRenderSymbol(): void {
  //   SceneCreator.scene.executeWhenReady(() => {
  //     EngineCreator.engine.runRenderLoop(() => {
  //       // Render one frame then stop
  //       SceneCreator.scene.render();
  //       Tools.CreateScreenshot(
  //         EngineCreator.engine,
  //         CameraCreator.camera,
  //         1024 * 4,
  //         undefined,
  //         "image/png",
  //         true,
  //       );
  //       EngineCreator.engine.stopRenderLoop();
  //     });
  //   });
  // }

  // SYMBOL RENDERING - END
}
