import { AbstractDebugContent } from '@kumu/components/debug-tool/content/abstract-debug-content';
import {
ATT_HTML_TITLE,
KumuCommsIds,
KumuDebugContentIds,
} from '@kumu/components/debug-tool/debug-tool-enums';
import { CommsService } from '@kumu/services/comms/comms-service';
import { KumuCascade } from '@kumu/services/comms/data/kumu-cascade';
import { KumuFreeSpin } from '@kumu/services/comms/data/kumu-free-spin';
import {
KumuSpinType,
KumuWagerResponse,
} from '@kumu/services/comms/data/kumu-wager-response';
import { KumuActionData } from '@kumu/services/comms/schema/request/kumu-action-data';
import { KumuRequestDataSchema } from '@kumu/services/comms/schema/request/kumu-request-data-schema';
import { KumuResponseDataSchema } from '@kumu/services/comms/schema/response/kumu-response-data-schema';
import { KumuReelData } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { SessionRecord } from '@kumu/services/comms/session/session-record';
import {
CommsEvent,
DebugToolEvent,
} from '@kumu/services/services-enums';
import { Log,renderTemplate } from '@kumu/utils';
import {
ctSeparatorReelData,
ctSeparatorReels,
ctSeparatorSpins,
ctSpinCopiedClipboard,
} from './cheat-tool/cheat-tool-spin';

import actionBtnTemplate from '@kumu/components/debug-tool/content/action-btn.html.ejs';
import commsDebugTemplate from '@kumu/components/debug-tool/content/comm-debug-content.html.ejs';
import { registry } from '@kumu/registry/registry';

/**
 * Tool to visual the comm messages with server
 */
export class CommsDebugContent extends AbstractDebugContent {
  /** CommsService {@link CommsService} */
  protected commsService: CommsService;
  /** Area to display the possible action */
  protected actionFieldSet: HTMLFieldSetElement;
  /** Select Area to display the history of actions */
  protected recordSelect: HTMLSelectElement;
  /** TextArea reserved to display the parsed response*/
  protected reponseAreaParsed: HTMLTextAreaElement;
  /** TextArea reserved to display the raw response*/
  protected reponseAreaRaw: HTMLTextAreaElement;
  /** Indicating if the response as been received */
  protected awaitingResponse: boolean;
  /** Click to copy the string from Cheattool */
  protected btnCopyCtString: HTMLButtonElement;
  /** current Record Selected */
  protected selectedRecord: SessionRecord<
    KumuRequestDataSchema,
    KumuResponseDataSchema
  >;

  constructor(
    id: string,
    contentContainer: HTMLDivElement,
    tabContainer: HTMLDivElement,
    tabAsset: string
  ) {
    super(id, contentContainer, tabContainer, tabAsset);
    this.awaitingResponse = false;
  }

  public init(): void {
    this.debugToolService
      .getDebugActionMap()
      .forEach((action: KumuActionData, title: string) => {
        this.addAction(title);
      });
  }

  protected initComponentAndServices(): void {
    this.commsService = registry.getService(CommsService);
  }

  protected createContent(): string {
    return renderTemplate(commsDebugTemplate, {
      content_id: KumuDebugContentIds.COMMS,
      content_title: ATT_HTML_TITLE,
      fieldset_id: KumuCommsIds.ACTION_FIELDSET,
      records_container: KumuCommsIds.RECORDS_CONTAINER,
      response_container_parsed: KumuCommsIds.RESPONSE_CONTAINER_PARSED,
      response_container_raw: KumuCommsIds.RESPONSE_CONTAINER_RAW,
      copy_ct_string_id: KumuCommsIds.COPY_CT_STRING_BTN,
    });
  }

  protected initHtmlElements(): void {
    this.actionFieldSet = document.getElementById(
      KumuCommsIds.ACTION_FIELDSET
    ) as HTMLFieldSetElement;

    this.recordSelect = document.getElementById(
      KumuCommsIds.RECORDS_CONTAINER
    ) as HTMLSelectElement;

    this.reponseAreaParsed = document.getElementById(
      KumuCommsIds.RESPONSE_CONTAINER_PARSED
    ) as HTMLTextAreaElement;

    this.reponseAreaRaw = document.getElementById(
      KumuCommsIds.RESPONSE_CONTAINER_RAW
    ) as HTMLTextAreaElement;

    this.btnCopyCtString = document.getElementById(
      KumuCommsIds.COPY_CT_STRING_BTN
    ) as HTMLButtonElement;
  }

  protected createListeners(): void {
    this.eventsService.router.on(
      DebugToolEvent.debugActionAdded,
      (title: string) => {
        this.addAction(title);
      }
    );

    this.recordSelect.addEventListener('change', (ev: Event) =>
      this.onRecordChangeHandler(ev)
    );

    this.eventsService.router.on(CommsEvent.onAddRecord, () =>
      this.onAddRecordHandler()
    );

    this.eventsService.router.on(CommsEvent.onAddRecord, (record) => {
      this.awaitingResponse = false;

      /// Can freeze the game for a couple of second above 300 commandOrders
      this.populateResponseDetails(record);
    });

    this.btnCopyCtString.addEventListener('click', () =>
      this.extractCtString()
    );
  }

  /**
   * Add action possible to add in the action field
   * @param title - Name of the action
   */
  public addAction(title: string): void {
    const actionBtnHtml = renderTemplate(actionBtnTemplate, {
      title: title,
      title_prefix: KumuCommsIds.ACTION_BTN_PREFIX,
    });
    this.actionFieldSet.insertAdjacentHTML('beforeend', actionBtnHtml);
    const actionBtn = document.getElementById(
      KumuCommsIds.ACTION_BTN_PREFIX + title
    ) as HTMLButtonElement;
    actionBtn.addEventListener('click', () => {
      this.onActionBtnClickHandler(title);
    });
  }

  /**
   * Action on click on an actionbutton
   * @param title - Name of the action
   * @returns
   */
  protected onActionBtnClickHandler(title: string): void {
    if (this.awaitingResponse === true) {
      return;
    }
    this.awaitingResponse = true;
    this.reponseAreaParsed.innerHTML = `Awaiting ${title}...`;
    this.reponseAreaRaw.innerHTML = `Awaiting ${title}...`;
    this.commsService.sendRequest({
      kumu: this.debugToolService.getDebugAction(title),
    });
  }

  /**
   * When a record is created get the curent date and time
   * @param record - Record created
   */
  protected onAddRecordHandler(): void {
    this.recordSelect.innerHTML = '';
    this.recordSelect.value = '';

    this.commsService
      .gameSession()
      .getHistory()
      .forEach((record) => {
        const date = record.createdAt;
        const dateFormatted =
          ('0' + date.getHours()).slice(-2) +
          ':' +
          ('0' + date.getMinutes()).slice(-2) +
          ':' +
          ('0' + date.getSeconds()).slice(-2) +
          ' ' +
          ('000' + date.getMilliseconds()).slice(-3);

        const option = document.createElement('option');
        option.setAttribute('value', record.id);
        option.innerHTML = `[${dateFormatted}] ${record.actionType().toUpperCase()}`;
        this.recordSelect.prepend(option);
        this.recordSelect.value = record.id;
      });
  }

  /** When record is selected
   * @param event - Event sent when record is changed
   */
  protected onRecordChangeHandler(event: Event): void {
    const selectEl = event.target as HTMLSelectElement;
    const record = this.commsService.gameSession().getRecord(selectEl.value);
    if (record) {
      this.populateResponseDetails(record);
      Log.d(`[DebugTool] ${record.actionType()} record`, record);
    }
  }

  /**
   * Display a record in the response area
   * @param record - Record to display
   */
  protected populateResponseDetails(
    record: SessionRecord<KumuRequestDataSchema, KumuResponseDataSchema>
  ): void {
    this.selectedRecord = record;
    this.reponseAreaParsed.innerHTML = JSON.stringify(record.response, null, 3);
    this.reponseAreaRaw.innerHTML = JSON.stringify(record.raw, null, 3);
  }

  /**
   * Transform the response to a string for Cheatool
   */
  protected extractCtString(): void {
    if (this.selectedRecord) {
      let theString = '';
      let previousFs = '0';
      const wager = (this.selectedRecord.response as KumuWagerResponse).wager;
      if (!wager || !wager.spin) {
        Log.d('[CommTool] Could not extract spin from this selection');
        return;
      }
      wager.spin.forEach((spin: KumuSpinType, index) => {
        if (index !== 0) {
          theString = theString + ctSeparatorSpins;
        }
        const fs =
          spin instanceof KumuFreeSpin ||
          (spin instanceof KumuCascade && previousFs === '1')
            ? '1'
            : '0';
        previousFs = fs;
        const cascade = spin instanceof KumuCascade ? '1' : '0';
        theString =
          theString + fs + ctSeparatorReels + cascade + ctSeparatorReelData;
        spin.reels.forEach((reel: KumuReelData, key: number) => {
          theString =
            theString +
            ctSeparatorReels +
            key +
            ctSeparatorReelData +
            reel.stopIndex +
            ctSeparatorReelData +
            reel.reelSet +
            ctSeparatorReelData +
            reel.reelIndex +
            ctSeparatorReelData +
            '0' +
            ctSeparatorReelData;
        });
      });
      Log.d('[CommTool] String Extraction', theString);
      navigator.clipboard.writeText(theString);
      const originalMsg = this.btnCopyCtString.innerHTML;
      this.btnCopyCtString.innerHTML = ctSpinCopiedClipboard;
      setTimeout(() => {
        this.btnCopyCtString.innerHTML = originalMsg;
      }, 2500);
    }
  }
}
