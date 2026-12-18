import { AxiosResponse } from 'axios';

import { KumuBuyBonus } from '@kumu/services/comms/data/kumu-buy-bonus';
import { KumuFreeSpin } from '@kumu/services/comms/data/kumu-free-spin';
import { KumuSpin } from '@kumu/services/comms/data/kumu-spin';
import {
  KumuSpinType,
  KumuWagerResponse,
} from '@kumu/services/comms/data/kumu-wager-response';
import { CommsResponseParser } from '@kumu/services/comms/parser/comms-parser';
import {
  KumuAction,
  KumuActionData,
} from '@kumu/services/comms/schema/request/kumu-action-data';
import { KumuRequestDataSchema } from '@kumu/services/comms/schema/request/kumu-request-data-schema';
import { RawResponse } from '@kumu/services/comms/schema/response/kumu-response-data-schema';

import { registry } from '@kumu/registry/registry';
import { KumuMultiplierWin } from '@kumu/services/comms/data/wins/kumu-multiplier-win';
import { KumuSymbolRemovalWin } from '@kumu/services/comms/data/wins/kumu-symbol-removal-win';
import { KumuWaysWin } from '@kumu/services/comms/data/wins/kumu-ways-win';
import { SC } from '@kumu/services/comms/schema/slot-clarity/sc-aloha-schema';
import { i18nService } from '@kumu/services/i18n/i18n-service';
import { parseCascades } from './parse-cascades';
import { parseFreeSpinsData } from './parse-free-spins-data';
import { parseFreeSpinsExtra } from './parse-free-spins-extra';
import { parseFreeSpinsWin } from './parse-free-spins-win';
import { parseMultiplierWin } from './parse-multiplier-win';
import { parseSpin } from './parse-spin';
import { parseSymbolRemoveTransform } from './parse-symbol-remove-transform';
import { parseSymbolRemoveWin } from './parse-symbol-remove-win';
import { parseSymbolRewriteTransform } from './parse-symbol-rewrite-transform';
import { parseWins } from './parse-wins';

const validActions = [KumuAction.wager, KumuAction.buy];

export class AlohaWagerResponseParser implements CommsResponseParser<
  KumuWagerResponse,
  AxiosResponse<RawResponse, KumuRequestDataSchema>
> {
  protected packetObj: { [key: string]: SC.Packet } = {};
  protected parserFunctions: { [key: string]: (...args: any) => void | any };

  protected featureName: Record<string, string>;

  constructor() {
    // this.parserFunctions = new Map();
    this.registerParserFunctions();
  }

  public registerParserFunctions() {
    this.parserFunctions = {
      [SC.DataEventType.EVENT_SPIN]: parseSpin,
      [SC.DataEventType.EVENT_FREESPIN_DATA]: parseFreeSpinsData,
      [SC.DataEventType.EVENT_WINS]: parseWins,
      [SC.DataEventType.EVENT_DROP]: parseCascades,
      [SC.DataEventType.EVENT_FREESPINS_AWARDED]: parseFreeSpinsWin,
      [SC.DataEventType.EVENT_FREESPINS_EXTRA]: parseFreeSpinsExtra,
      [SC.DataEventType.OPERATION_REMOVE]: parseSymbolRemoveTransform,
      [SC.DataEventType.OPERATION_REWRITE]: parseSymbolRewriteTransform,
      [SC.DataEventType.EVENT_SYMB_REMOVAL]: parseSymbolRemoveWin,
      [SC.DataEventType.MULTIPLIER_WIN]: parseMultiplierWin,
    };
  }

  public validate(
    data: KumuWagerResponse,
    response: AxiosResponse<RawResponse, KumuRequestDataSchema>,
    kumuData: KumuActionData
  ): boolean {
    return validActions.includes(kumuData.action);
  }

  public parse(
    data: KumuWagerResponse,
    response: AxiosResponse<RawResponse, KumuRequestDataSchema>,
    kumuData: KumuActionData
  ): KumuWagerResponse {
    data = new KumuWagerResponse();
    data.status = response.data.status;
    data.message = response.data.message;
    delete this.packetObj;
    this.packetObj = {};

    this.preformatWagerData(response.data.wagerData);
    this.parseWagerData(response.data.wagerData, data, kumuData);
    this.parseFinancials(data);
    this.parseLinkedWins(data);

    return data;
  }

  protected parseFinancials(data: KumuWagerResponse): void {
    data.wager.financial.totalWin = data.wager.spin.reduce(
      (sPrev: number, sCurr: KumuSpinType) => sPrev + sCurr.getTotalWin(),
      0
    );
  }

  protected parseWagerData(
    scWagerData: SC.WagerData,
    data: KumuWagerResponse,
    kumuData: KumuActionData
  ): void {
    const commandOrder: SC.PacketTag[] = this.getCommandOrder(scWagerData);
    // Log.w(`DynaWagerResponseParser parseWagerData : `, scWagerData);

    let fsLeft;
    // parse cmds, now with their correlating packets inside
    for (let i = 0; i < commandOrder.length; i++) {
      const cmd = commandOrder[i];

      // Log.c(`black`, `parse cmd: `, cmd, i);

      // Handle game event packet
      if (cmd.category === 'event' && cmd.context === 'message') {
        const eventData = cmd.packet.message_event;

        // Log.c(`orange`, ` parse game_event: `, eventData, data);

        switch (eventData.eventType) {
          case SC.DataEventType.EVENT_SPIN:
            i += this.handleSpin(data, commandOrder, i, eventData, fsLeft);
            break;
          case SC.DataEventType.EVENT_WINS:
            this.handleWins(data, commandOrder, i);
            break;
          case SC.DataEventType.EVENT_DROP:
            i += this.handleDrop(data, commandOrder, i);
            break;
          case SC.DataEventType.EVENT_SYMB_REMOVAL:
            this.handleSymbRemoval(data, eventData);
            // unused
            break;
          case SC.DataEventType.EVENT_SYMB_MULTI_INCREASE:
            this.handleSymbMultiIncrease();
            // unused
            break;
          case SC.DataEventType.EVENT_SYMB_BOOST_BY:
            this.handleSymbBoostBy();
            // unused
            break;
          case SC.DataEventType.EVENT_SYMB_BOOST_FAIL:
            this.handleSymbBoostFail();
            // unused
            break;
          case SC.DataEventType.EVENT_FREESPINS_AWARDED:
            this.handleFreespinsAwarded(data, eventData, kumuData.name);
            break;
          case SC.DataEventType.EVENT_FREESPINS_EXTRA:
            this.handleFreespinsExtra(data, eventData);
            break;
          case SC.DataEventType.EVENT_FREESPINS_LEFT:
            fsLeft = this.handleFreespinsLeft(eventData);
            break;
        }
      } else if (cmd.category === 'transform' && cmd.context === 'board') {
        const boardTransform = cmd.packet.board_transform;
        switch (boardTransform.operationType) {
          case SC.DataEventType.OPERATION_REMOVE:
            this.handleOperationRemove(data, boardTransform);
            break;
          case SC.DataEventType.OPERATION_REWRITE:
            this.handleOperationRewrite(data, boardTransform);
            break;
        }
      } else if (cmd.category === 'update' && cmd.context === 'multiplier') {
        this.handleMultiplierWin(data, cmd.packet.multiplier_update);
      }

      const lastSpin = data.getLastSpin();
      if (lastSpin !== undefined) {
        this.handleFreespinData(data, lastSpin, fsLeft);
      }
    }
  }

  protected parseLinkedWins(data: KumuWagerResponse): void {
    data.wager.spin.forEach((spin) => {
      const waysWins = spin.wins
        .filter((win) => win instanceof KumuWaysWin)
        .filter((win) => win.positions !== undefined);

      const multiplierWins = spin.wins.filter(
        (win) => win instanceof KumuMultiplierWin
      );

      const symbolRemovalWins = spin.wins.filter(
        (win) => win instanceof KumuSymbolRemovalWin
      );

      waysWins.forEach((ww) => {
        ww.linkedWins.push(
          ...multiplierWins.filter((mw) => mw.symbol === ww.symbol)
        );
        ww.linkedWins.push(
          ...symbolRemovalWins.filter((rm) => rm.symbol === ww.symbol)
        );
      });
    });
  }

  protected preformatWagerData(scWagerData: SC.WagerData): void {
    const { packets, commandOrder } = scWagerData;

    // Format packets obj for easy retrieval using UUID
    Object.values(packets).forEach((pkts: SC.Packet[]) => {
      pkts.forEach((packet) => {
        this.packetObj[packet.uid] = packet;
        delete this.packetObj[packet.uid].uid;
      });
    });

    // Add relevant packet to the commands so all info is in one place
    for (let i = 0; i < commandOrder.length; i++) {
      const cmd = commandOrder[i];
      cmd.packet = this.packetObj[cmd.uid];
    }
  }

  protected getMultiplierCmd(
    cmds: SC.PacketTag[],
    startIndex: number
  ): SC.PacketTag {
    for (let i = startIndex; i < cmds.length; i++) {
      const cmd = cmds.slice(i, i + 1)[0];
      if (cmd.context === 'multiplier' && cmd.category === 'update') {
        return cmd;
      }
    }
  }

  protected getCommandOrder(scWagerData: SC.WagerData): SC.PacketTag[] {
    return scWagerData.commandOrder;
  }

  protected handleSpin(
    data: KumuWagerResponse,
    commandOrder: SC.PacketTag[],
    i: number,
    eventData: SC.MessageEventData,
    fsLeft: number
  ): number {
    const spinCmds: {
      spins: SC.PacketTag[];
      outcomes: SC.PacketTag[];
    } = { spins: [], outcomes: [] };
    for (let j = i + 1; j < commandOrder.length; j++) {
      if (commandOrder[j].context === 'message') {
        break;
      }

      if (commandOrder[j].category === 'spin') {
        spinCmds.spins.push(commandOrder[j]);
      } else if (commandOrder[j].category === 'outcome') {
        spinCmds.outcomes.push(commandOrder[j]);
      }
    }
    const SpinClass =
      eventData.state === 'Freespin Spin' ? KumuFreeSpin : KumuSpin;
    this.parserFunctions[SC.DataEventType.EVENT_SPIN](
      data,
      spinCmds,
      SpinClass,
      fsLeft
    );
    return spinCmds.spins.length + spinCmds.outcomes.length;
  }

  protected handleFreespinData(
    data: KumuWagerResponse,
    kumuSpin: KumuSpin,
    fsLeft: number
  ) {
    this.parserFunctions[SC.DataEventType.EVENT_FREESPIN_DATA](
      data,
      kumuSpin,
      fsLeft
    );
  }

  protected handleWins(
    data: KumuWagerResponse,
    commandOrder: SC.PacketTag[],
    i: number
  ) {
    const winCmd = commandOrder.slice(i + 1, i + 2)[0];
    const wins = this.parserFunctions[SC.DataEventType.EVENT_WINS](
      winCmd.packet?.game_payout
    );
    data.getLastSpin().wins.push(...wins);
  }

  protected handleDrop(
    data: KumuWagerResponse,
    commandOrder: SC.PacketTag[],
    i: number
  ): number {
    const cascadeCmds: {
      drops: SC.PacketTag[];
      transforms: SC.PacketTag[];
      outcomes: SC.PacketTag[];
    } = { drops: [], transforms: [], outcomes: [] };
    for (let j = i + 1; j < commandOrder.length; j++) {
      if (commandOrder[j].context === 'message') {
        break;
      }

      if (commandOrder[j].category === 'drop') {
        cascadeCmds.drops.push(commandOrder[j]);
      } else if (commandOrder[j].category === 'transform') {
        cascadeCmds.transforms.push(commandOrder[j]);
      } else if (commandOrder[j].category === 'outcome') {
        cascadeCmds.outcomes.push(commandOrder[j]);
      }
    }
    this.parserFunctions[SC.DataEventType.EVENT_DROP](data, cascadeCmds);
    return (
      cascadeCmds.drops.length +
      // cascadeCmds.transforms.length +
      cascadeCmds.outcomes.length
    );
  }

  protected handleSymbRemoval(
    data: KumuWagerResponse, // eslint-disable-line @typescript-eslint/no-unused-vars
    eventData: SC.MessageEventData // eslint-disable-line @typescript-eslint/no-unused-vars
  ) {}
  protected handleSymbMultiIncrease() {}
  protected handleSymbBoostBy() {}
  protected handleSymbBoostFail() {}

  protected handleFreespinsAwarded(
    data: KumuWagerResponse,
    eventData: SC.MessageEventData,
    kumuDataName: string
  ) {
    let lastSpin = data.getLastSpin();
    if (!lastSpin) {
      lastSpin = new KumuBuyBonus();
      data.wager.spin.push(lastSpin);
    }
    const i18n = registry.getService(i18nService);

    let bonusName = '';
    if (kumuDataName === undefined) {
      bonusName = i18n.get(this.featureName[eventData.eventValue]);
    } else {
      bonusName = i18n.get(this.featureName[kumuDataName]);
    }

    const wins = this.parserFunctions[SC.DataEventType.EVENT_FREESPINS_AWARDED](
      eventData,
      bonusName
    );
    // lastSpin.freeSpins.awarded = parseInt(eventData.eventValue);
    // lastSpin.freeSpins.remaining = parseInt(eventData.eventValue);
    lastSpin.wins.push(...wins);
  }

  protected handleFreespinsExtra(
    data: KumuWagerResponse,
    eventData: SC.MessageEventData
  ) {
    const lastSpin = data.getLastSpin();
    const wins =
      this.parserFunctions[SC.DataEventType.EVENT_FREESPINS_EXTRA](eventData);
    lastSpin.wins.push(...wins);
  }

  protected handleFreespinsLeft(
    eventData: SC.MessageEventData // eslint-disable-line @typescript-eslint/no-unused-vars
  ): number | undefined {
    return undefined;
  }

  protected handleMultiplierWin(
    data: KumuWagerResponse, // eslint-disable-line @typescript-eslint/no-unused-vars
    multiplierUpdate: SC.MultiplierUpdate // eslint-disable-line @typescript-eslint/no-unused-vars
  ): void {}

  protected handleOperationRemove(
    data: KumuWagerResponse, // eslint-disable-line @typescript-eslint/no-unused-vars
    boardTransform: SC.BoardTransformData // eslint-disable-line @typescript-eslint/no-unused-vars
  ): void {}

  protected handleOperationRewrite(
    data: KumuWagerResponse, // eslint-disable-line @typescript-eslint/no-unused-vars
    boardTransform: SC.BoardTransformData // eslint-disable-line @typescript-eslint/no-unused-vars
  ): void {}
}
