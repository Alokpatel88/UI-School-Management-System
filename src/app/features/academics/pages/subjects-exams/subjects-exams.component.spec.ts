import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SubjectsExamsComponent } from './subjects-exams.component';

describe('SubjectsExamsComponent', () => {
  it('should create', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(SubjectsExamsComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});
