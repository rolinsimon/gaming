import { DeviceService } from '@kumu/services/device/device-service';

export class HacksawDeviceService extends DeviceService {
  constructor() {
    super();
  }

  public isMobile(): boolean {
    const channel = new URLSearchParams(window.location.href).get('channel');
    return channel === 'mobile';
  }
}
