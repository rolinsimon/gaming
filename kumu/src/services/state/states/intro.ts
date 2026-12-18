import { OutgoingVendorEvent } from '@kumu/services/services-enums';
import { State } from '@kumu/services/state/state';

export class IntroState extends State {
  // protected popupInstance: PopupDefaultContent;

  public async onEnter(): Promise<void> {
    // const IntroPopupClass = registry.getClass<PopupDefaultContent>(
    //   KumuPopups.INTRO,
    // );
    // this.popupInstance = new IntroPopupClass();

    const introDismissed = this.animationAdapter.sceneShowGameIntro();
    this.eventsService.router.emit(OutgoingVendorEvent.onIntroScreenShowing);
    await introDismissed;

    this.complete();
  }

  // public getPopupInstance() {
  //   return this.popupInstance;
  // }
}
