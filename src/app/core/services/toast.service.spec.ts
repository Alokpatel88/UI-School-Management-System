import { TestBed } from '@angular/core/testing';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  it('should add and dismiss toasts', () => {
    const service = TestBed.inject(ToastService);
    service.success('Saved');
    expect(service.toasts().length).toBe(1);
    service.dismiss(service.toasts()[0].id);
    expect(service.toasts().length).toBe(0);
  });
});
