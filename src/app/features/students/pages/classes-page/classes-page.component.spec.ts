import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ClassesPageComponent } from './classes-page.component';

describe('ClassesPageComponent', () => {
  it('should create', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    const fixture = TestBed.createComponent(ClassesPageComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});
