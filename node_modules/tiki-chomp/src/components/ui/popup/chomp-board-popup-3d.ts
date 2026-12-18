// import { IKumuOverlayProps } from '@kumu/components/html/overlay/html-overlay-interfaces';
// import { HtmlPopupDefaultContent } from '@kumu/components/html/popup/html-popup-default-content';
// import { DeepPartial } from '@kumu/global/types/deep-partial';
// import { GameSettingsEvent } from '@kumu/services/services-enums';

// const overlayIn: DeepPartial<IKumuOverlayProps> = {
//   opacity: 0,
//   duration: 0.35,
//   continue: true,
//   delay: 0.25,
// };

// const overlayOut: DeepPartial<IKumuOverlayProps> = {
//   duration: 0.3,
// };

// type BoardOverlayEvent =
//   | typeof GameSettingsEvent.onIntroShowHideButtons
//   | typeof GameSettingsEvent.onFsStartShowHideOverlay
//   | typeof GameSettingsEvent.onFsEndShowHideOverlay;

// class ChompBoardPopup3dContent extends HtmlPopupDefaultContent {
//   constructor(idContent: string, overlayEvent: BoardOverlayEvent) {
//     super(idContent, {
//       showOverlayProps: overlayIn,
//       hideOverlayProps: overlayOut,
//     });
//     void overlayEvent;
//     this.content.style.opacity = '0';
//     // this.eventsService.router.on(overlayEvent, (on: boolean) => {
//     //   if (on) {
//     //     void this.show();
//     //   } else {
//     //     void this.hide();
//     //   }
//     // });
//   }

//   protected getContent(idContent: string): string {
//     return `<div id="${idContent}"></div>`;
//   }

//   protected onShowComplete(): void {}

//   protected onHideComplete(): void {}
// }

// export class IntroPopup3dContent extends ChompBoardPopup3dContent {
//   constructor() {
//     super('intro-popup', GameSettingsEvent.onIntroShowHideButtons);
//   }
// }

// export class FreeSpinStartPopup3dContent extends ChompBoardPopup3dContent {
//   constructor(idContent = 'fs-start-popup') {
//     super(idContent, GameSettingsEvent.onFsStartShowHideOverlay);
//   }
// }

// export class FreeSpinEndPopup3dContent extends ChompBoardPopup3dContent {
//   constructor(idContent = 'fs-end-popup') {
//     super(idContent, GameSettingsEvent.onFsEndShowHideOverlay);
//   }
// }
