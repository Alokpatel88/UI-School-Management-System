import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '@env/environment';
import { JpqlAdminService } from './jpql-admin.service';

describe('JpqlAdminService', () => {
  let service: JpqlAdminService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(JpqlAdminService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('executes a query with the backend request shape', () => {
    const payload = { jpql: 'SELECT u FROM User u', maxResults: null, nativeSql: false };
    service.executeQuery(payload).subscribe();

    const request = httpTesting.expectOne(`${environment.apiBaseUrl}/admin/jpql/execute`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(payload);
    request.flush({
      success: true,
      message: 'Query executed successfully',
      data: {
        queryType: 'SELECT',
        columns: ['id'],
        rows: [{ id: 1 }],
        rowCount: 1,
        affectedRows: null,
        executionTimeMs: 14,
      },
      timestamp: '2026-12-26T18:30:00Z',
    });
  });

  it('loads the JPA entity schema', () => {
    service.getEntities().subscribe();

    const request = httpTesting.expectOne(`${environment.apiBaseUrl}/admin/jpql/entities`);
    expect(request.request.method).toBe('GET');
    request.flush({
      success: true,
      message: 'Entities fetched successfully',
      data: [{ entityName: 'User', fields: ['email', 'id'] }],
      timestamp: '2026-12-26T18:30:00Z',
    });
  });
});
