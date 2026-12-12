import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { StudentFormDrawerComponent } from './student-form-drawer.component';

describe('StudentFormDrawerComponent', () => {
  it('should create in enroll mode by default', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const fixture = TestBed.createComponent(StudentFormDrawerComponent);
    fixture.componentRef.setInput('open', false);
    fixture.detectChanges();
    expect(fixture.componentInstance.isEditMode()).toBeFalse();
  });
});
