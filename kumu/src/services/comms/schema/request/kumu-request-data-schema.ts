import { ICtCallRecord } from '@kumu/components/debug-tool/debug-tool-interfaces';
import { KumuActionData } from '@kumu/services/comms/schema/request/kumu-action-data';

export interface KumuRequestActionData {
  kumu: KumuActionData;
}

export interface KumuRequestDataSchema extends KumuRequestActionData {
  wagerType?: string;
  scenarioName?: string;
  callRecords?: ICtCallRecord[];
  sequenceId?: string;
  sequenceID?: string;
  tags?: string[];
}
