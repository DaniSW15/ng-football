import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IngestionJob } from '@ingestion/domain/ingestion-model';
import { IngestionStore } from '@ingestion/presentation/state/ingestion-store';
import { IngestionPage } from './ingestion-page';

describe('IngestionPage', () => {
  let fixture: ComponentFixture<IngestionPage>;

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

  const storeMock = {
    competitions: signal([]),
    seasons: signal([]),
    matches: signal([]),
    teamById: signal(new Map()),
    selectedCompetitionId: signal(null),
    selectedSeasonId: signal(null),
    selectedMatchId: signal(null),
    referenceLoading: signal(false),
    referenceError: signal(null),
    jobs: signal([sampleJob]),
    selectedJob: signal(sampleJob),
    limit: signal(20),
    mutating: signal(false),
    isPolling: signal(false),
    isJobsLoading: signal(false),
    isDetailLoading: signal(false),
    successMessage: signal<string | null>(null),
    error: signal<string | null>(null),
    detailError: signal<string | null>(null),
    loadReferenceData: vi.fn(),
    selectCompetition: vi.fn(),
    selectSeason: vi.fn(),
    selectMatch: vi.fn(),
    triggerSeasonFixtures: vi.fn().mockResolvedValue(undefined),
    triggerMatchResult: vi.fn().mockResolvedValue(undefined),
    loadJob: vi.fn(),
    setLimit: vi.fn(),
    refreshJobs: vi.fn(),
    stopPolling: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    await TestBed.configureTestingModule({
      imports: [IngestionPage],
      providers: [{ provide: IngestionStore, useValue: storeMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(IngestionPage);
    fixture.detectChanges();
  });

  it('should load reference data on init and render trigger forms, jobs table, and inspector', () => {
    expect(storeMock.loadReferenceData).toHaveBeenCalledTimes(1);
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Ingesta de Datos Deportivos');
    expect(text).toContain('1 jobs cargados');
    expect(text).toContain('Calendario / Fixtures');
  });
});
