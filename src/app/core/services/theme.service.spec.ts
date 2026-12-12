import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let service: ThemeService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(ThemeService);
  });

  it('should toggle between light and dark modes', () => {
    const initial = service.theme();
    service.toggle();
    expect(service.theme()).not.toBe(initial);
  });
});
