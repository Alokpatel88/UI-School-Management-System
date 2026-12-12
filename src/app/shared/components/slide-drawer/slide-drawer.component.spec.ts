import { TestBed } from '@angular/core/testing';
import { SlideDrawerComponent } from './slide-drawer.component';

describe('SlideDrawerComponent', () => {
  it('should create', () => {
    const fixture = TestBed.createComponent(SlideDrawerComponent);
    fixture.componentRef.setInput('open', true);
    fixture.componentRef.setInput('title', 'Test Drawer');
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
