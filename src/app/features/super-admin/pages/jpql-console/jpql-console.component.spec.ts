import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { JpqlAdminService } from '../../services/jpql-admin.service';
import { JpqlConsoleComponent } from './jpql-console.component';

describe('JpqlConsoleComponent', () => {
  let fixture: ComponentFixture<JpqlConsoleComponent>;
  let component: JpqlConsoleComponent;

  beforeEach(async () => {
    const jpqlAdmin = jasmine.createSpyObj<JpqlAdminService>('JpqlAdminService', [
      'getEntities',
      'executeQuery',
    ]);
    jpqlAdmin.getEntities.and.returnValue(
      of({
        success: true,
        message: 'Entities fetched successfully',
        data: [],
        timestamp: '2026-12-26T18:30:00Z',
      })
    );

    await TestBed.configureTestingModule({
      imports: [JpqlConsoleComponent],
      providers: [{ provide: JpqlAdminService, useValue: jpqlAdmin }],
    }).compileComponents();

    fixture = TestBed.createComponent(JpqlConsoleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('downloads the query result as Excel-compatible CSV', async () => {
    const createObjectUrl = spyOn(URL, 'createObjectURL').and.returnValue('blob:jpql-result');
    const click = spyOn(HTMLAnchorElement.prototype, 'click');
    component.result.set({
      queryType: 'SELECT',
      columns: ['id', 'email'],
      rows: [
        { id: 1, email: 'hello,"world"' },
        { id: 2, email: '=1+1' },
      ],
      rowCount: 2,
      affectedRows: null,
      executionTimeMs: 14,
    });

    component.downloadExcelCsv();

    const blob = createObjectUrl.calls.mostRecent().args[0] as Blob;
    const bytes = new Uint8Array(await blob.arrayBuffer());
    expect(Array.from(bytes.slice(0, 3))).toEqual([0xef, 0xbb, 0xbf]);
    expect(new TextDecoder().decode(bytes.slice(3))).toBe(
      '"id","email"\r\n"1","hello,""world"""\r\n"2","\'=1+1"'
    );
    expect(click).toHaveBeenCalled();
  });
});
