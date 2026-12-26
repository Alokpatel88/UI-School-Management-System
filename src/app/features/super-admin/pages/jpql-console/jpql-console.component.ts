import { Component, ElementRef, OnInit, ViewChild, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { EntitySchemaDto, JpqlAdminService, JpqlExecuteResponse } from '../../services/jpql-admin.service';

const SAMPLE_QUERIES = [
  { label: 'All users', query: 'SELECT u FROM User u', nativeSql: false },
  { label: 'All schools', query: 'SELECT s FROM School s', nativeSql: false },
  { label: 'Public users table', query: 'SELECT * FROM public.users', nativeSql: true },
];

@Component({
  selector: 'app-jpql-console',
  standalone: true,
  templateUrl: './jpql-console.component.html',
  styleUrl: './jpql-console.component.scss',
})
export class JpqlConsoleComponent implements OnInit {
  private readonly jpqlAdmin = inject(JpqlAdminService);

  @ViewChild('queryEditor') private queryEditor?: ElementRef<HTMLTextAreaElement>;

  readonly sampleQueries = SAMPLE_QUERIES;
  readonly query = signal('');
  readonly maxResultsInput = signal('');
  readonly nativeSql = signal(false);
  readonly loading = signal(false);
  readonly result = signal<JpqlExecuteResponse | null>(null);
  readonly resultError = signal('');
  readonly copyNotice = signal('');
  readonly referenceOpen = signal(true);
  readonly entities = signal<EntitySchemaDto[]>([]);
  readonly entitiesLoading = signal(true);
  readonly entitiesError = signal('');
  readonly entitySearch = signal('');
  readonly expandedEntity = signal<string | null>(null);

  readonly filteredEntities = computed(() => {
    const search = this.entitySearch().trim().toLowerCase();
    if (!search) return this.entities();
    return this.entities().filter(
      (entity) =>
        entity.entityName.toLowerCase().includes(search) ||
        entity.fields.some((field) => field.toLowerCase().includes(search))
    );
  });

  readonly isReadResult = computed(() => {
    const type = this.result()?.queryType.toUpperCase();
    return type === 'SELECT' || type === 'WITH' || type === 'SHOW' || type === 'EXPLAIN';
  });

  ngOnInit(): void {
    this.loadEntities();
  }

  loadEntities(): void {
    this.entitiesLoading.set(true);
    this.entitiesError.set('');
    this.jpqlAdmin.getEntities().subscribe({
      next: (response) => {
        this.entitiesLoading.set(false);
        if (!response.success) {
          this.entitiesError.set(response.message);
          return;
        }
        this.entities.set(response.data);
      },
      error: (error: unknown) => {
        this.entitiesLoading.set(false);
        this.entitiesError.set(this.errorMessage(error, 'Could not load entity reference.'));
      },
    });
  }

  executeQuery(): void {
    const jpql = this.query().trim();
    if (!jpql) {
      this.resultError.set('Enter a query before running it.');
      this.result.set(null);
      return;
    }

    const maxResultsText = this.maxResultsInput().trim();
    const maxResults = maxResultsText ? Number(maxResultsText) : null;
    if (maxResults !== null && (!Number.isInteger(maxResults) || maxResults < 1)) {
      this.resultError.set('Max Results must be a positive whole number.');
      this.result.set(null);
      return;
    }

    this.loading.set(true);
    this.result.set(null);
    this.resultError.set('');
    this.copyNotice.set('');

    this.jpqlAdmin.executeQuery({ jpql, maxResults, nativeSql: this.nativeSql() }).subscribe({
      next: (response) => {
        this.loading.set(false);
        if (!response.success) {
          this.resultError.set(response.message);
          return;
        }
        this.result.set(response.data);
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.resultError.set(this.errorMessage(error, 'Query execution failed.'));
      },
    });
  }

  onEditorKeydown(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      this.executeQuery();
    }
  }

  applySample(sample: (typeof SAMPLE_QUERIES)[number]): void {
    this.query.set(sample.query);
    this.nativeSql.set(sample.nativeSql);
  }

  clearQuery(): void {
    this.query.set('');
    this.maxResultsInput.set('');
    this.result.set(null);
    this.resultError.set('');
    this.copyNotice.set('');
    this.queryEditor?.nativeElement.focus();
  }

  updateQuery(event: Event): void {
    this.query.set((event.target as HTMLTextAreaElement).value);
  }

  updateMaxResults(event: Event): void {
    this.maxResultsInput.set((event.target as HTMLInputElement).value);
  }

  updateEntitySearch(event: Event): void {
    this.entitySearch.set((event.target as HTMLInputElement).value);
  }

  insertReference(text: string): void {
    const editor = this.queryEditor?.nativeElement;
    const currentQuery = this.query();
    if (!editor) {
      this.query.set(currentQuery ? `${currentQuery} ${text}` : text);
      return;
    }

    const start = editor.selectionStart ?? currentQuery.length;
    const end = editor.selectionEnd ?? start;
    const updatedQuery = `${currentQuery.slice(0, start)}${text}${currentQuery.slice(end)}`;
    this.query.set(updatedQuery);
    queueMicrotask(() => {
      editor.focus();
      editor.setSelectionRange(start + text.length, start + text.length);
    });
  }

  copyJson(): void {
    const result = this.result();
    if (!result) return;

    navigator.clipboard.writeText(JSON.stringify(result, null, 2)).then(
      () => this.copyNotice.set('JSON copied to clipboard.'),
      () => this.copyNotice.set('Clipboard access is unavailable in this browser.')
    );
  }

  downloadExcelCsv(): void {
    const result = this.result();
    if (!result) return;

    const rows = [
      result.columns.map((column) => this.csvCell(column)).join(','),
      ...result.rows.map((row) =>
        result.columns.map((column) => this.csvCell(row[column])).join(',')
      ),
    ];
    const csv = `\uFEFF${rows.join('\r\n')}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `jpql-query-result-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  displayCell(value: unknown): string {
    if (value === null || value === undefined) return 'null';
    if (typeof value === 'string') return value;
    if (typeof value === 'object') return JSON.stringify(value) ?? String(value);
    return String(value);
  }

  private csvCell(value: unknown): string {
    let text = this.displayCell(value);
    if (typeof value === 'string' && /^\s*[=+\-@]/.test(text)) {
      text = `'${text}`;
    }
    return `"${text.replace(/"/g, '""')}"`;
  }

  private errorMessage(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      const body = error.error as { message?: unknown } | null;
      if (typeof body?.message === 'string' && body.message.length > 0) return body.message;
      if (typeof error.message === 'string' && error.message.length > 0) return error.message;
    }
    if (typeof error === 'object' && error !== null && 'message' in error) {
      const message = (error as { message?: unknown }).message;
      if (typeof message === 'string' && message.length > 0) return message;
    }
    return fallback;
  }
}
