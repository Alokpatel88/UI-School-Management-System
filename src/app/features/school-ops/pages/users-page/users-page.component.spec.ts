import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { UsersPageComponent } from './users-page.component';

describe('UsersPageComponent', () => {
  it('should create', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(UsersPageComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});
