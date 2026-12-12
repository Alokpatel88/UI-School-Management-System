import { TestBed } from '@angular/core/testing';
import { StatusBadgeComponent } from './status-badge.component';

describe('StatusBadgeComponent', () => {
  it('should map PAID to emerald variant', () => {
    const fixture = TestBed.createComponent(StatusBadgeComponent);
    fixture.componentRef.setInput('status', 'PAID');
    fixture.detectChanges();
    expect(fixture.componentInstance.variant()).toBe('emerald');
  });
});
