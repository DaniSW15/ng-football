import { TestBed } from '@angular/core/testing';
import { of, Subject } from 'rxjs';
import { GetPlayers } from '@players/application/get-players';
import { ScoredScoutingReport } from '@scouting/domain/scouting-model';
import { GetScoutingReportsUsecase } from '@scouting/application/get-scouting-reports-usecase';
import { GetScoutingReportUsecase } from '@scouting/application/get-scouting-report-usecase';
import { CreateScoutingReportUsecase } from '@scouting/application/create-scouting-report-usecase';
import { SearchScoutingReportsUsecase } from '@scouting/application/search-scouting-reports-usecase';
import { ScoutingStore } from './scouting-store';

describe('ScoutingStore', () => {
  const sampleReport = {
    id: 'rep-1',
    title: 'Scouting: Extremo izquierdo',
    content: 'Gran aceleración en primeros metros.',
    playerId: 'player-1',
    matchId: null,
    author: 'Chief Scout',
    summary: 'Perfil élite',
    tags: ['1v1', 'winger'],
    createdAt: '2026-11-25T01:00:00Z',
  };

  let store: ScoutingStore;
  let searchSpy: ReturnType<typeof vi.fn>;
  let createSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    searchSpy = vi.fn().mockReturnValue(of([{ report: sampleReport, score: 0.9142 }]));
    createSpy = vi
      .fn()
      .mockReturnValue(of({ ...sampleReport, id: 'rep-2', title: 'Nuevo informe' }));

    TestBed.configureTestingModule({
      providers: [
        ScoutingStore,
        {
          provide: GetScoutingReportsUsecase,
          useValue: { execute: () => of([sampleReport]) },
        },
        {
          provide: GetScoutingReportUsecase,
          useValue: { execute: () => of(sampleReport) },
        },
        {
          provide: CreateScoutingReportUsecase,
          useValue: { execute: createSpy },
        },
        {
          provide: SearchScoutingReportsUsecase,
          useValue: { execute: searchSpy },
        },
        {
          provide: GetPlayers,
          useValue: { execute: () => of([]) },
        },
      ],
    });

    store = TestBed.inject(ScoutingStore);
  });

  it('should load initial reports, create new report, and clear search cleanly', async () => {
    TestBed.tick();
    expect(store.reports()).toEqual([sampleReport]);

    await store.createReport({
      title: 'Nuevo informe',
      content: 'Contenido detallado del jugador evaluado.',
      playerId: 'player-1',
      matchId: null,
      author: 'Chief Scout',
      summary: null,
      tags: ['laliga'],
    });
    expect(store.reports()[0].id).toBe('rep-2');

    store.searchReports({ query: 'desequilibrio', topK: 5, playerId: null });
    TestBed.tick();
    expect(store.isSearchActive()).toBe(true);
    expect(store.searchResults()[0].score).toBe(0.9142);

    store.clearSearch();
    expect(store.isSearchActive()).toBe(false);
  });

  it('should cancel obsolete semantic search requests on rapid updates', () => {
    const slowSearch$ = new Subject<ScoredScoutingReport[]>();
    searchSpy.mockImplementation((payload) => {
      if (payload.query === 'lento') {
        return slowSearch$.asObservable();
      }
      return of([{ report: sampleReport, score: 0.88 }]);
    });

    store.searchReports({ query: 'lento', topK: 5, playerId: null });
    TestBed.tick();
    expect(slowSearch$.observed).toBe(true);

    store.searchReports({ query: 'rápido', topK: 5, playerId: null });
    TestBed.tick();
    expect(slowSearch$.observed).toBe(false);
    expect(store.searchResults()[0].score).toBe(0.88);
  });
});
