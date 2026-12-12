import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AcademicYearsComponent } from './academic-years.component';

describe('AcademicYearsComponent', () => {
  it('should create', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const fixture = TestBed.createComponent(AcademicYearsComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});
