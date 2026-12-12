import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LandingPageComponent } from './landing-page.component';

describe('LandingPageComponent', () => {
  it('should create and toggle annual billing', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(LandingPageComponent);
    expect(fixture.componentInstance.annualBilling()).toBeTrue();
    fixture.componentInstance.annualBilling.set(false);
    expect(fixture.componentInstance.annualBilling()).toBeFalse();
  });
});
