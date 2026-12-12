import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TeachersPageComponent } from './teachers-page.component';

describe('TeachersPageComponent', () => {
  it('should create', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(TeachersPageComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});
