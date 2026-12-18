import {
ATT_HTML_TITLE,
ATT_MENU_HEIGHT,
ATT_MENU_WIDTH,
} from '@kumu/components/debug-tool/debug-tool-enums';
import { AbstractMenuContent } from '@kumu/components/html/menu/content/abstract-menu-content';
import paytableContainerTemplate from '@kumu/components/html/menu/content/default-paytable-content.html.ejs';
import payoutContainerTemplate from '@kumu/components/html/menu/content/symbol-payout-content.html.ejs';
import {
KumuMenuContentIds,
PaytableContentIds,
} from '@kumu/components/html/menu/html-menu-enums';
import { ReelsComponent } from '@kumu/components/reels/reels-component';
import { addKumuClickListeners } from '@kumu/global/functions/add-kumu-click-listener';
import { registry } from '@kumu/registry/registry';
import { AssetService } from '@kumu/services/assets/asset-service';
import { CommsService } from '@kumu/services/comms/comms-service';
import {
IInitPaytableEntity,
KumuInitResponseDataSchema,
} from '@kumu/services/comms/schema/response/kumu-init-response-data-schema';
import { CommsEvent } from '@kumu/services/services-enums';
import { renderTemplate } from '@kumu/utils';

/**
 * Content for the Paytable page
 */
export class PaytableContent extends AbstractMenuContent {
  constructor(id: string, contentContainer: HTMLDivElement) {
    super(id, contentContainer);
    const comms: CommsService = registry.getService(CommsService);
    const response = comms.gameSession()?.initRecord()
      ?.response as KumuInitResponseDataSchema;

    if (response === undefined || response.initData === undefined) {
      this.eventsService.router.on(
        CommsEvent.onDataIn,
        this.initPaytable,
        this
      );
    } else {
      this.initPaytable(response);
    }
  }

  protected initPaytable(response?: KumuInitResponseDataSchema) {
    if (response === undefined || response.initData === undefined) {
      return;
    }

    const paytableEntities = response?.initData?.paytable?.paytableEntities;
    if (paytableEntities) {
      this.populatePaytable(paytableEntities);
    }
    this.eventsService.router.off(CommsEvent.onDataIn, this.initPaytable, this);
  }

  protected createContent(): string {
    return renderTemplate(paytableContainerTemplate, {
      id_paytable_container: this.id,
      id_paytable_close_button: PaytableContentIds.CLOSE_BUTTON,
      id_paytable_scroll_container: PaytableContentIds.SCROLL_CONTAINER,
      menu_height: ATT_MENU_HEIGHT,
      menu_width: ATT_MENU_WIDTH,
      menu_title: ATT_HTML_TITLE,
    });
  }

  protected createListeners(): void {
    addKumuClickListeners(
      document.getElementById(PaytableContentIds.CLOSE_BUTTON),
      () =>
        this.menuComponent.changeContentTo(KumuMenuContentIds.BUTTONS_CONTAINER)
    );
  }

  /**
   * Create dynamically the paytable for settings
   */
  protected populatePaytable(paytableEntities: IInitPaytableEntity[]): void {
    const assetService = registry.getService(AssetService);
    const reelsProps = registry.getComponent(ReelsComponent).getProps();
    const symbols = reelsProps.standardReels.reelsDefault.symbols;

    const scroll = document.getElementById(
      PaytableContentIds.SCROLL_CONTAINER
    ) as HTMLDivElement;

    paytableEntities.reverse().forEach((payout: IInitPaytableEntity) => {
      const symbol = symbols[payout.symbolChar].static.frame;
      const tableId = symbol + '-payouts';

      const payoutContainer = renderTemplate(payoutContainerTemplate, {
        symbol_img: assetService.getHtmlSrcFromAtlas(symbol),
        id_table_payouts: tableId,
      });
      scroll.insertAdjacentHTML('afterbegin', payoutContainer);

      const table = document.getElementById(tableId) as HTMLTableElement;
      payout.pairs.forEach((value: { lookup: number; pay: number }) => {
        const keys = Object.keys(value);
        const tr = table.insertRow(0);

        const lookupCell = tr.insertCell(0);
        lookupCell.innerHTML = value.lookup + ': ';
        lookupCell.className = keys[0] + 'Cell';
        const payCell = tr.insertCell(1);
        payCell.innerHTML = '' + value.pay;
        payCell.className = keys[1] + 'Cell';
      });
    });
  }
}
