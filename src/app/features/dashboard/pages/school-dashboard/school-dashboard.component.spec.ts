import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SchoolDashboardComponent } from './school-dashboard.component';

describe('SchoolDashboardComponent', () => {
  it('should create', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    const fixture = TestBed.createComponent(SchoolDashboardComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});
