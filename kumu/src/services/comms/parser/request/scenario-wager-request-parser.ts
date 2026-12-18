import { ICtCallRecord } from '@kumu/components/debug-tool/debug-tool-interfaces';
import { registry } from '@kumu/registry/registry';
import { CommsRequestParser } from '@kumu/services/comms/parser/comms-parser';
import {
KumuAction,
KumuActionData,
} from '@kumu/services/comms/schema/request/kumu-action-data';
import { KumuRequestDataSchema } from '@kumu/services/comms/schema/request/kumu-request-data-schema';
import { DebugToolService } from '@kumu/services/debug-tool/debug-tool-service';
import { AxiosRequestConfig } from 'axios';
import { CommsService } from '../../comms-service';
import { KumuCascade } from '../../data/kumu-cascade';
import {
KumuSpinType,
KumuWagerResponse,
} from '../../data/kumu-wager-response';
import {
KumuReelData,
KumuWinData,
} from '../../schema/response/kumu-wager-response-data-schema';

const validActions = [
  KumuAction.initScenario,
  KumuAction.wager,
  KumuAction.saveScenario,
  KumuAction.deleteScenario,
  KumuAction.renameScenario,
  KumuAction.saveLastSpin,
];

/**
 * Request parser for scenarios init, overload classic wager, or save new scenarios
 */
export class ScenarioWagerRequestParser extends CommsRequestParser {
  /** DebugToolService {@link DebugToolService} */
  protected debugToolService: DebugToolService;
  /** CommsService {@link CommsService} */
  protected commsService: CommsService;

  constructor() {
    super();
    this.debugToolService = registry.getService(DebugToolService);
    this.commsService = registry.getService(CommsService);
  }

  public validate(
    data: KumuRequestDataSchema,
    request: unknown,
    kumuData: KumuActionData
  ): boolean {
    return validActions.includes(kumuData.action);
  }

  public parse(
    data: KumuRequestDataSchema,
    request: AxiosRequestConfig<KumuRequestDataSchema>,
    kumuData: KumuActionData
  ): KumuRequestDataSchema {
    if (__DEBUG__ || __STAGING__) {
      request.url = KumuAction.initScenario;
      if (kumuData.action === KumuAction.initScenario) {
        request.method = 'GET';
        return data;
      } else if (kumuData.action === KumuAction.wager) {
        const ctSpinRequest = this.debugToolService?.getCheatToolSpin();
        if (ctSpinRequest !== undefined) {
          kumuData.action = KumuAction.validateScenario;
          request.method = 'PATCH';
          data.wagerType = 'BASIC';
          data.scenarioName = ctSpinRequest.scenarioName;
          data.callRecords = ctSpinRequest.callRecords;
        } else {
          const preset = this.debugToolService?.getSelectedScenarioName();
          if (preset) {
            kumuData.action = KumuAction.wagerScenario;
            request.method = 'POST';
            data.wagerType = 'BASIC';
            data.scenarioName = preset;
          } else {
            return data;
          }
        }
      } else if (kumuData.action === KumuAction.saveScenario) {
        const ctScenarioName = this.debugToolService?.getScenarioData();
        const ctSpinRequest = this.debugToolService?.getCheatToolSpin();
        if (ctScenarioName !== null && ctSpinRequest !== undefined) {
          request.method = 'PUT';
          data.wagerType = 'BASIC';
          data.scenarioName = ctScenarioName;
          data.callRecords = ctSpinRequest.callRecords;
          data.sequenceID =
            this.debugToolService?.getForcersSequenceId(ctScenarioName);
          data.tags = this.debugToolService?.getForcersTags(ctScenarioName);

          return data;
        }
      } else if (kumuData.action === KumuAction.renameScenario) {
        request.method = 'PUT';
        data.sequenceID = kumuData.id;
        data.scenarioName = kumuData.name;

        return data;
      } else if (kumuData.action === KumuAction.deleteScenario) {
        request.method = 'DELETE';
        data.scenarioName = kumuData.name;

        return data;
      } else if (kumuData.action === KumuAction.saveLastSpin) {
        const record = this.commsService.gameSession().current();
        const customScenarioName =
          this.debugToolService?.getCustomScenarioName();
        const callRecords: ICtCallRecord[] = [];
        let countSpin = 0;
        if (record?.request?.kumu?.action === 'wager') {
          const spinRecord = (record.response as KumuWagerResponse).wager.spin;
          const extraTags: string[] = this.extraTags();
          spinRecord.forEach((spin: KumuSpinType) => {
            const spinPrefix = `${('0' + countSpin).slice(-2)}-${spin instanceof KumuCascade ? 'Cascade' : 'Spin'}|`;
            spin.wins.forEach((win: KumuWinData) => {
              if ('symbol' in win && 'payout' in win && 'amount' in win.payout)
                extraTags.push(
                  `${spinPrefix}Win_${win.symbol}-${win.payout.amount}`
                );
            });
            spin.reels.forEach((reel: KumuReelData) => {
              const callRecord: ICtCallRecord = {
                keyData: {
                  actionType: spin instanceof KumuCascade ? 'CASCADE' : 'SPIN',
                  dataSet: reel.reelSet,
                  setIndex: 'Reel_' + reel.reelIndex,
                },
                result: reel.stopIndex,
              };
              callRecords.push(callRecord);
            });
            countSpin++;
          });
          request.method = 'PUT';
          data.wagerType = 'BASIC';
          data.scenarioName = customScenarioName;
          data.callRecords = callRecords;
          data.sequenceID = `CUSTOM-SCENARIO-${new Date().getTime()}-${spinRecord.length}-${callRecords.length}`;
          data.tags = record.raw.scenarioData.tags.concat(extraTags);
        }

        return data;
      }
    }
    return data;
  }

  protected extraTags(): string[] {
    return [];
  }
}
