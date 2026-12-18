import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { Scene } from '@babylonjs/core/scene';

import { HtmlOverlayComponent } from '@kumu/components/html/overlay/html-overlay-component';
import { KumuOverlayIds } from '@kumu/components/html/overlay/html-overlay-enums';
import { registry } from '@kumu/registry/registry';
import { KumuGambleData } from '@kumu/services/comms/schema/response/kumu-wager-feature-schema';
import { EventsService } from '@kumu/services/events/events-service';
import {
  GameSettingsEvent,
  KumuEventType,
  StateServiceEvent,
} from '@kumu/services/services-enums';
import { WhiteboxCameraCreator } from '../../creators/camera-creator';
import { SceneCreator } from '../../creators/scene-creator';
import { WhiteboxWinBoard } from './whitebox-win-board';

export class WhiteboxWinCeremony {
  static tn: TransformNode | undefined;
  static board: WhiteboxWinBoard | undefined;

  static create(scene: Scene): void {
    WhiteboxWinCeremony.dispose();

    const tn = new TransformNode('whitebox-win-ceremony', scene);
    tn.parent = WhiteboxCameraCreator.camera;
    tn.position.set(0, 0, -2.5);
    tn.setEnabled(false);
    WhiteboxWinCeremony.tn = tn;

    const board = new WhiteboxWinBoard(scene);
    board.setParent(tn);
    WhiteboxWinCeremony.board = board;
  }

  static dispose(): void {
    WhiteboxWinCeremony.tn?.dispose();
    WhiteboxWinCeremony.tn = undefined;
    WhiteboxWinCeremony.board = undefined;
  }

  static async showBoardTutorial(): Promise<void> {
    await WhiteboxWinCeremony.present(
      'Dustin Wilds',
      'Intro',
      GameSettingsEvent.onIntroShowHideButtons,
    );
  }

  static async hideBoardTutorial(): Promise<void> {
    await WhiteboxWinCeremony.dismiss(GameSettingsEvent.onIntroShowHideButtons);
  }

  static async showBoardFreeSpins(
    awarded?: number,
    featureName?: string,
  ): Promise<void> {
    await WhiteboxWinCeremony.present(
      featureName || 'Free Spins',
      awarded === undefined ? '' : `${awarded}`,
      GameSettingsEvent.onFsStartShowHideOverlay,
    );
  }

  static async hideBoardFreeSpins(): Promise<void> {
    await WhiteboxWinCeremony.dismiss(
      GameSettingsEvent.onFsStartShowHideOverlay,
    );
  }

  static async showBoardFreeSpinsExtra(awarded?: number): Promise<void> {
    await WhiteboxWinCeremony.present(
      'Extra Free Spins',
      awarded === undefined ? '' : `+${awarded}`,
      GameSettingsEvent.onFsStartShowHideOverlay,
    );
  }

  static async showBoardWinSummary(
    awarded?: number,
    totalWin?: string,
  ): Promise<void> {
    const lines = [totalWin ?? '', awarded === undefined ? '' : `${awarded}`]
      .filter((line) => line.length > 0)
      .join('  ');
    await WhiteboxWinCeremony.present(
      'Total Win',
      lines,
      GameSettingsEvent.onFsEndShowHideOverlay,
    );
  }

  static async hideBoardWinSummary(): Promise<void> {
    await WhiteboxWinCeremony.dismiss(GameSettingsEvent.onFsEndShowHideOverlay);
  }

  static async showBoardMaxWinSummary(amount?: string): Promise<void> {
    await WhiteboxWinCeremony.present(
      'Max Win',
      amount ?? '5000x',
      GameSettingsEvent.onFsEndShowHideOverlay,
    );
  }

  static async hideBoardMaxWinSummary(): Promise<void> {
    await WhiteboxWinCeremony.dismiss(GameSettingsEvent.onFsEndShowHideOverlay);
  }

  static async showBoardCollect(data: KumuGambleData): Promise<void> {
    await WhiteboxWinCeremony.present(
      'Collect',
      `${data.response.amountFrom} → ${data.response.amountTo}`,
      GameSettingsEvent.onFsEndShowHideOverlay,
    );
  }

  // /** GDD p6: Collect awards the bonus total; Gamble opens the red/green wheel. */
  // static async showBoardGambleChoice(
  //   data: KumuAnimAdapterGambleChoiceData,
  // ): Promise<'collect' | 'gamble'> {
  //   WhiteboxWinCeremony.ensureCreated();
  //   const tn = WhiteboxWinCeremony.tn;
  //   const board = WhiteboxWinCeremony.board;
  //   if (tn === undefined || board === undefined) {
  //     return 'collect';
  //   }

  //   tn.setEnabled(true);
  //   await board.onOff(true, 'Bonus Win', `${data.amountFrom}`);

  //   // Do not emit onFsEndShowHideOverlay here — that popup always shows
  //   // "CLICK TO CONTINUE" (GDD p6 wants Collect / Gamble instead).
  //   await WhiteboxWinCeremony.hideContinueOverlay();

  //   const choice = await WhiteboxWinCeremony.waitForGambleChoice(
  //     data.canGamble,
  //   );
  //   WhiteboxWinCeremony.tn?.setEnabled(false);
  //   if (WhiteboxWinCeremony.board) {
  //     await WhiteboxWinCeremony.board.onOff(false);
  //   }
  //   return choice;
  // }

  private static ensureCreated(): void {
    if (WhiteboxWinCeremony.tn === undefined && SceneCreator.scene) {
      WhiteboxWinCeremony.create(SceneCreator.scene);
    }
  }

  private static async present(
    title: string,
    body: string,
    overlayEvent: keyof KumuEventType,
  ): Promise<void> {
    WhiteboxWinCeremony.ensureCreated();
    const tn = WhiteboxWinCeremony.tn;
    const board = WhiteboxWinCeremony.board;
    if (tn === undefined || board === undefined) {
      return;
    }

    tn.setEnabled(true);
    await board.onOff(true, title, body);

    const events = registry.getService(EventsService);
    events.router.emit(overlayEvent, true);
    // void registry.getComponent(HtmlOverlayComponent).show({
    //   opacity: 0,
    //   continue: true,
    //   duration: 0.35,
    //   delay: 0.25,
    // });

    await new Promise<void>((resolve) => {
      events.router.once(StateServiceEvent.onOverlayContinueClick, async () => {
        await WhiteboxWinCeremony.dismiss(overlayEvent);
        resolve();
      });
    });
  }

  // private static waitForGambleChoice(
  //   canGamble: boolean,
  // ): Promise<'collect' | 'gamble'> {
  //   return new Promise((resolve) => {
  //     const host =
  //       document.getElementById(AlohaCanvas.canvasHtml) ?? document.body;
  //     const layer = document.createElement('div');
  //     layer.id = 'whitebox-gamble-choice';
  //     layer.className =
  //       'fixed inset-0 z-[60] flex items-end justify-center pointer-events-none';
  //     layer.style.paddingBottom = '12vh';

  //     const row = document.createElement('div');
  //     row.className = 'flex gap-6 pointer-events-auto';

  //     const makeButton = (label: string, choice: 'collect' | 'gamble') => {
  //       const button = document.createElement('button');
  //       button.type = 'button';
  //       button.textContent = label;
  //       button.className =
  //         'min-w-[10rem] px-6 py-3 rounded-2xl border-2 border-solid text-white text-xl bg-amber-500 hover:scale-105 active:scale-95';
  //       button.addEventListener(
  //         'click',
  //         (event) => {
  //           event.stopPropagation();
  //           layer.remove();
  //           resolve(choice);
  //         },
  //         { once: true },
  //       );
  //       return button;
  //     };

  //     row.appendChild(makeButton('COLLECT', 'collect'));
  //     if (canGamble) {
  //       row.appendChild(makeButton('GAMBLE', 'gamble'));
  //     }
  //     layer.appendChild(row);
  //     host.appendChild(layer);
  //   });
  // }

  private static async hideContinueOverlay(): Promise<void> {
    const continueEl = document.getElementById(KumuOverlayIds.TO_CONTINUE);
    if (continueEl) {
      continueEl.style.display = 'none';
      continueEl.style.opacity = '0';
      continueEl.style.pointerEvents = 'none';
    }
    await registry.getComponent(HtmlOverlayComponent).hide({
      opacity: 0,
      continue: true,
      duration: 0.01,
      delay: 0,
    });
  }

  private static async dismiss(
    overlayEvent: keyof KumuEventType,
  ): Promise<void> {
    const events = registry.getService(EventsService);
    if (WhiteboxWinCeremony.board) {
      await WhiteboxWinCeremony.board.onOff(false);
    }
    events.router.emit(overlayEvent, false);
    WhiteboxWinCeremony.tn?.setEnabled(false);
  }
}
