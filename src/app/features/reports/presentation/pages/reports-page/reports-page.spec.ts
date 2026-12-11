import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GeneratedReport } from '@reports/domain/report-model';
import { ReportsStore } from '@reports/presentation/state/reports-store';
import { ReportsPage } from './reports-page';

describe('ReportsPage', () => {
  let fixture: ComponentFixture<ReportsPage>;

  const sampleReport: GeneratedReport = {
    subjectType: 'player',
    targetId: '44444444-4444-4444-4444-444444444444',
    format: 'markdown',
    rawContent: '# Scouting Dossier: Pedri',
    parsedJson: null,
    generatedAt: '2026-11-25T01:00:00Z',
  };

  const storeMock = {
    selectedSubjectType: signal<'player' | 'match' | 'agent_session'>('player'),
    selectedFormat: signal<'markdown' | 'html' | 'json'>('markdown'),
    activeCatalogTargetId: signal<string | null>(sampleReport.targetId),
    players: signal([]),
    competitions: signal([]),
    seasons: signal([]),
    matches: signal([]),
    agentSessions: signal([]),
    teamById: signal(new Map()),
    selectedPlayerId: signal<string | null>(null),
    selectedCompetitionId: signal<string | null>(null),
    selectedSeasonId: signal<string | null>(null),
    selectedMatchId: signal<string | null>(null),
    selectedSessionId: signal<string | null>(null),
    report: signal<GeneratedReport | null>(sampleReport),
    isGenerating: signal(false),
    referenceLoading: signal(false),
    referenceWarning: signal<string | null>(null),
    error: signal<string | null>(null),
    loadReferenceData: vi.fn(),
    selectSubjectType: vi.fn(),
    selectFormat: vi.fn(),
    selectPlayer: vi.fn(),
    selectCompetition: vi.fn(),
    selectSeason: vi.fn(),
    selectMatch: vi.fn(),
    selectSession: vi.fn(),
    generateReport: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    await TestBed.configureTestingModule({
      imports: [ReportsPage],
      providers: [{ provide: ReportsStore, useValue: storeMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(ReportsPage);
    fixture.detectChanges();
  });

  it('should load reference data on init and render report selector + preview', () => {
    expect(storeMock.loadReferenceData).toHaveBeenCalledTimes(1);
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Reportes y Dossiers Ejecutivos');
    expect(text).toContain('MARKDOWN listo');
    expect(text).toContain('# Scouting Dossier: Pedri');
  });
});
