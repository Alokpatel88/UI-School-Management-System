import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class DeviceService {
  private readonly KEY = 'sms_web_device_id';

  getDeviceId(): string {
    let id = localStorage.getItem(this.KEY);
    if (!id) {
      id = 'web-' + crypto.randomUUID();
      localStorage.setItem(this.KEY, id);
    }
    return id;
  }
}
