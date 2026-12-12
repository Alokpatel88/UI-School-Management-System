import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FeeLedgersComponent } from './fee-ledgers.component';

describe('FeeLedgersComponent', () => {
  it('should create', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const fixture = TestBed.createComponent(FeeLedgersComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});
