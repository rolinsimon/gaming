import { KumuActionData } from '@kumu/services/comms/schema/request/kumu-action-data';
import { KumuRequestDataSchema } from '@kumu/services/comms/schema/request/kumu-request-data-schema';
import { KumuResponseDataSchema } from '@kumu/services/comms/schema/response/kumu-response-data-schema';

abstract class AbstractCommsParser<DataType, PacketType> {
  /**
   * Validate whether this comms data requires parsing by this class
   *
   * @param data - incoming/outgoing data
   * @param packet - incoming/outgoing packet
   * @param kumuData - internal data used to send the request
   * @returns
   */
  public abstract validate(
    data: DataType,
    packet: PacketType,
    kumuData: KumuActionData
  ): boolean;
  /**
   * Return mutated data to the format expected by the internal systems
   *
   * @param data - incoming/outgoing data
   * @param packet - incoming/outgoing packet
   * @param kumuData - internal data used to send the request
   */
  public abstract parse(
    data: DataType,
    packet: PacketType,
    kumuData: KumuActionData
  ): DataType;
}

/**
 * Manipulates request data or the request packet it is contained in
 */
export class CommsRequestParser<
  RequestDataType = KumuRequestDataSchema,
  RequestPacketType = unknown,
> implements AbstractCommsParser<RequestDataType, RequestPacketType> {
  public validate(
    data: RequestDataType, // eslint-disable-line @typescript-eslint/no-unused-vars
    request: RequestPacketType, // eslint-disable-line @typescript-eslint/no-unused-vars
    kumuData: KumuActionData // eslint-disable-line @typescript-eslint/no-unused-vars
  ): boolean {
    return false;
  }

  public parse(
    data: RequestDataType,
    request: RequestPacketType, // eslint-disable-line @typescript-eslint/no-unused-vars
    kumuData: KumuActionData // eslint-disable-line @typescript-eslint/no-unused-vars
  ): RequestDataType {
    return data as RequestDataType;
  }
}

/**
 * Manipulates response data or the request packet it is contained in
 */
export class CommsResponseParser<
  ResponseDataType = KumuResponseDataSchema,
  ResponsePacketType = unknown,
> implements AbstractCommsParser<ResponseDataType, ResponsePacketType> {
  public validate(
    data: ResponseDataType, // eslint-disable-line @typescript-eslint/no-unused-vars
    response: ResponsePacketType, // eslint-disable-line @typescript-eslint/no-unused-vars
    kumuData: KumuActionData // eslint-disable-line @typescript-eslint/no-unused-vars
  ): boolean {
    return false;
  }

  public parse(
    data: ResponseDataType,
    response: ResponsePacketType, // eslint-disable-line @typescript-eslint/no-unused-vars
    kumuData: KumuActionData // eslint-disable-line @typescript-eslint/no-unused-vars
  ): ResponseDataType {
    return data as ResponseDataType;
  }
}
