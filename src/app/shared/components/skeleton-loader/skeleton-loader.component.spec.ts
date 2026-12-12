import { TestBed } from '@angular/core/testing';
import { SkeletonLoaderComponent } from './skeleton-loader.component';

describe('SkeletonLoaderComponent', () => {
  it('should create default 4 rows', () => {
    const fixture = TestBed.createComponent(SkeletonLoaderComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.items().length).toBe(4);
  });
});
