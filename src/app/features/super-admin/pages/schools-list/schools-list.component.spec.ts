import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SchoolsListComponent } from './schools-list.component';

describe('SchoolsListComponent', () => {
  it('should create', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const fixture = TestBed.createComponent(SchoolsListComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});
