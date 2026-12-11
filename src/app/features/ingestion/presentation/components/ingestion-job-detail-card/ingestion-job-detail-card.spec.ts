import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IngestionJob } from '@ingestion/domain/ingestion-model';
import { IngestionJobDetailCard } from './ingestion-job-detail-card';

describe('IngestionJobDetailCard', () => {
  let fixture: ComponentFixture<IngestionJobDetailCard>;

  const sampleJob: IngestionJob = {
    id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    entityType: 'fixtures',
    source: 'mock',
    status: 'failed',
    recordsProcessed: 2,
    errorMessage: 'Error de conexión externa',
    contextMetadata: { season_id: 'season-1' },
    startedAt: '2026-11-25T01:00:00Z',
    finishedAt: '2026-11-25T01:00:02Z',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IngestionJobDetailCard],
    }).compileComponents();

    fixture = TestBed.createComponent(IngestionJobDetailCard);
  });

  it('should display job metadata, error message, context metadata, and polling status', () => {
    const refreshSpy = vi.fn();
    const stopSpy = vi.fn();
    fixture.componentInstance.refreshJob.subscribe(refreshSpy);
    fixture.componentInstance.stopPolling.subscribe(stopSpy);

    fixture.componentRef.setInput('selectedJob', sampleJob);
    fixture.componentRef.setInput('isPolling', true);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Fallido');
    expect(text).toContain('Error de conexión externa');
    expect(text).toContain('season-1');
    expect(text).toContain('Sondeo automático activo');

    const stopBtn = fixture.nativeElement.querySelector('.btn-link') as HTMLButtonElement;
    stopBtn.click();
    expect(stopSpy).toHaveBeenCalledTimes(1);

    const refreshBtn = fixture.nativeElement.querySelector(
      '.detail-header .btn-secondary',
    ) as HTMLButtonElement;
    refreshBtn.click();
    expect(refreshSpy).toHaveBeenCalledWith(sampleJob.id);
  });

  it('should validate lookup UUID and emit lookupSubmitted when valid', async () => {
    const lookupSpy = vi.fn();
    fixture.componentInstance.lookupSubmitted.subscribe(lookupSpy);
    fixture.detectChanges();

    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    fixture.componentInstance.lookupModel.set({ jobId: 'invalid' });
    fixture.detectChanges();
    form.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(lookupSpy).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('#job-lookup-error')).toBeTruthy();

    fixture.componentInstance.lookupModel.set({
      jobId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    });
    fixture.detectChanges();
    form.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(lookupSpy).toHaveBeenCalledWith('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa');
  });
});
