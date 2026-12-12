import { TestBed } from '@angular/core/testing';
import { DeviceService } from './device.service';

describe('DeviceService', () => {
  it('should generate and persist a stable deviceId', () => {
    localStorage.clear();
    const service = TestBed.inject(DeviceService);
    const first = service.getDeviceId();
    const second = service.getDeviceId();
    expect(first).toContain('web-');
    expect(first).toBe(second);
  });
});
