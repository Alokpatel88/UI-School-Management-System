import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { OnboardDrawerComponent } from './onboard-drawer.component';

describe('OnboardDrawerComponent', () => {
  it('should create', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const fixture = TestBed.createComponent(OnboardDrawerComponent);
    fixture.componentRef.setInput('open', false);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
