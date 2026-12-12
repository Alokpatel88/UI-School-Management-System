import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AttendancePageComponent } from './attendance-page.component';

describe('AttendancePageComponent', () => {
  it('should create', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(AttendancePageComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});
