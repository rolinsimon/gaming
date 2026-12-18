import { registry } from '@kumu/registry/registry';
import { CommsResponseParser } from '@kumu/services/comms/parser/comms-parser';
import {
KumuAction,
KumuActionData,
} from '@kumu/services/comms/schema/request/kumu-action-data';
import { KumuResponseDataSchema } from '@kumu/services/comms/schema/response/kumu-response-data-schema';
import { DebugToolService } from '@kumu/services/debug-tool/debug-tool-service';
import { AxiosResponse } from 'axios';

const SCENARIO_PATCH_RESPONSE_iD = 'SCENARIOS';
const SCENARIO_SUCCESS_STATUS = 'success';

export class ScenarioResponseParser extends CommsResponseParser {
  /** DebugToolService {@link DebugToolService} */
  protected debugToolService: DebugToolService;

  constructor() {
    super();
    this.debugToolService = registry.getService(DebugToolService);
  }

  public validate(
    data: KumuResponseDataSchema,
    response: AxiosResponse,
    kumuData: KumuActionData
  ): boolean {
    if (__DEBUG__ || __STAGING__) {
      if (
        kumuData.action === KumuAction.initScenario ||
        kumuData.action === KumuAction.saveScenario ||
        kumuData.action === KumuAction.renameScenario ||
        kumuData.action === KumuAction.saveLastSpin
      ) {
        const payload = response?.data;
        if (
          payload &&
          typeof payload === 'object' &&
          'scenarios' in payload &&
          payload.scenarios &&
          typeof payload.scenarios === 'object'
        ) {
          return Object.keys(payload.scenarios).length > 0;
        }
      } else if (kumuData.action === KumuAction.wager) {
        return response.data.responseID.includes(SCENARIO_PATCH_RESPONSE_iD);
      } else if (kumuData.action === KumuAction.deleteScenario) {
        return response.data.status === SCENARIO_SUCCESS_STATUS;
      }
    }
    return false;
  }

  public parse(
    data: KumuResponseDataSchema,
    response: AxiosResponse,
    kumuData: KumuActionData
  ): KumuResponseDataSchema {
    if (__DEBUG__ || __STAGING__) {
      if (kumuData.action === KumuAction.initScenario) {
        const { scenarios } = response.data;
        this.debugToolService.registerForcer(scenarios);
      } else if (kumuData.action === KumuAction.wager) {
        if (response.data.status === SCENARIO_SUCCESS_STATUS) {
          const { scenarios } = response.data;
          if (scenarios) {
            this.debugToolService.scenarioValidated(scenarios);
          }
        }
      } else if (kumuData.action === KumuAction.saveScenario) {
        if (response.data.status === SCENARIO_SUCCESS_STATUS) {
          const { scenarios } = response.data;
          this.debugToolService.scenarioSaved(scenarios);
        }
      } else if (kumuData.action === KumuAction.renameScenario) {
        if (response.data.status === SCENARIO_SUCCESS_STATUS) {
          const { scenarios } = response.data;
          this.debugToolService.scenarioRenamed(scenarios);
        }
      } else if (kumuData.action === KumuAction.deleteScenario) {
        this.debugToolService.scenarioDeleted();
      } else if (kumuData.action === KumuAction.saveLastSpin) {
        const { scenarios } = response.data;
        this.debugToolService.customScenarioSaved(scenarios);
      }
    }
    return data;
  }
}
