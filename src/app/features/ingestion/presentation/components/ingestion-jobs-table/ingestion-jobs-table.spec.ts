import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IngestionJob } from '@ingestion/domain/ingestion-model';
import { IngestionJobsTable } from './ingestion-jobs-table';

describe('IngestionJobsTable', () => {
  let fixture: ComponentFixture<IngestionJobsTable>;

  const sampleJob: IngestionJob = {
    id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    entityType: 'fixtures',
    source: 'mock',
    status: 'completed',
    recordsProcessed: 10,
    errorMessage: null,
    contextMetadata: {},
    startedAt: '2026-11-25T01:00:00Z',
    finishedAt: '2026-11-25T01:00:01Z',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IngestionJobsTable],
    }).compileComponents();

    fixture = TestBed.createComponent(IngestionJobsTable);
  });

  it('should render empty state when jobs array is empty', () => {
    fixture.componentRef.setInput('jobs', []);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(
      'No hay trabajos de ingesta registrados aún.',
    );
  });

  it('should render jobs and emit selected job id or limit change', () => {
    const selectedSpy = vi.fn();
    const limitSpy = vi.fn();
    fixture.componentInstance.jobSelected.subscribe(selectedSpy);
    fixture.componentInstance.limitChanged.subscribe(limitSpy);

    fixture.componentRef.setInput('jobs', [sampleJob]);
    fixture.componentRef.setInput('selectedJobId', sampleJob.id);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Calendario / Fixtures');
    expect(fixture.nativeElement.textContent).toContain('Completado');

    const rowBtn = fixture.nativeElement.querySelector('.job-select-btn') as HTMLButtonElement;
    expect(rowBtn.getAttribute('aria-pressed')).toBe('true');
    rowBtn.click();
    expect(selectedSpy).toHaveBeenCalledWith(sampleJob.id);

    const select = fixture.nativeElement.querySelector(
      '#ingestion-limit-select',
    ) as HTMLSelectElement;
    select.value = '50';
    select.dispatchEvent(new Event('change'));
    expect(limitSpy).toHaveBeenCalledWith(50);
  });
});
