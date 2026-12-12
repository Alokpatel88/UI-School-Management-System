import { TestBed } from '@angular/core/testing';
import { StatCardComponent } from './stat-card.component';

describe('StatCardComponent', () => {
  it('should create', () => {
    const fixture = TestBed.createComponent(StatCardComponent);
    fixture.componentRef.setInput('label', 'Total Due');
    fixture.componentRef.setInput('value', '₹5,000.00');
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
