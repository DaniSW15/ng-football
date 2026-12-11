import { TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { GetAgentSessionsUsecase } from '@agents/application/get-agent-sessions-usecase';
import { GetCompetitionsUsecase } from '@competitions/application/get-competitions-usecase';
import { GetMatchesUsecase } from '@matches/application/get-matches-usecase';
import { GetPlayers } from '@players/application/get-players';
import { GetSeasonsByCompetitionUsecase } from '@seasons/application/get-seasons-by-competition-usecase';
import { GetTeamsUsecase } from '@teams/application/get-teams-usecase';
import { GetPlayerReportUsecase } from '@reports/application/get-player-report-usecase';
import { GetMatchReportUsecase } from '@reports/application/get-match-report-usecase';
import { GetAgentSessionReportUsecase } from '@reports/application/get-agent-session-report-usecase';
import { ReportsStore } from './reports-store';

describe('ReportsStore', () => {
  const player = {
    id: '44444444-4444-4444-4444-444444444444',
    firstName: 'Pedro',
    lastName: 'González',
    primaryPosition: 'MF' as const,
    knownName: 'Pedri',
    birthDate: null,
    nationalityCode: 'ESP',
    preferredFoot: 'right' as const,
    heightCm: 174,
    createdAt: '2026-01-01T00:00:00Z',
  };

  const session = {
    id: 'fff5aff5-14de-4c0f-9110-683fcb8d8a23',
    userId: 'user-1',
    agentProfileId: 'prof-1',
    title: 'Análisis táctico',
    contextMetadata: {},
    status: 'active',
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  };

  let store: ReportsStore;
  let playerReportSpy: ReturnType<typeof vi.fn>;
  let matchReportSpy: ReturnType<typeof vi.fn>;
  let sessionReportSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    playerReportSpy = vi.fn().mockImplementation((_id, format) => {
      if (format === 'json') {
        return of('{"player":{"name":"Pedri"}}');
      }
      return of(`# Dossier (${format})`);
    });
    matchReportSpy = vi.fn().mockReturnValue(of('<html><body>Match HTML</body></html>'));
    sessionReportSpy = vi.fn().mockReturnValue(of('# Session Brief'));

    TestBed.configureTestingModule({
      providers: [
        ReportsStore,
        { provide: GetPlayerReportUsecase, useValue: { execute: playerReportSpy } },
        { provide: GetMatchReportUsecase, useValue: { execute: matchReportSpy } },
        {
          provide: GetAgentSessionReportUsecase,
          useValue: { execute: sessionReportSpy },
        },
        { provide: GetPlayers, useValue: { execute: () => of([player]) } },
        { provide: GetCompetitionsUsecase, useValue: { execute: () => of([]) } },
        {
          provide: GetSeasonsByCompetitionUsecase,
          useValue: { execute: () => of([]) },
        },
        { provide: GetMatchesUsecase, useValue: { execute: () => of([]) } },
        { provide: GetTeamsUsecase, useValue: { execute: () => of([]) } },
        {
          provide: GetAgentSessionsUsecase,
          useValue: { execute: () => of([session]) },
        },
      ],
    });

    store = TestBed.inject(ReportsStore);
  });

  it('should load catalogs, generate player report, and renegotiate format via selectFormat', () => {
    store.loadReferenceData();
    TestBed.tick();

    expect(store.selectedPlayerId()).toBe(player.id);
    expect(store.activeCatalogTargetId()).toBe(player.id);

    store.generateReport({
      subjectType: 'player',
      targetId: player.id,
      format: 'markdown',
    });
    TestBed.tick();

    expect(store.report()?.rawContent).toBe('# Dossier (markdown)');
    expect(store.report()?.parsedJson).toBeNull();

    store.selectFormat('json');
    TestBed.tick();

    expect(store.report()?.format).toBe('json');
    expect(store.report()?.parsedJson).toEqual({ player: { name: 'Pedri' } });
  });

  it('should cancel obsolete requests on rapid format switches', () => {
    const slowMarkdown$ = new Subject<string>();
    playerReportSpy.mockImplementation((_id, format) => {
      if (format === 'markdown') {
        return slowMarkdown$.asObservable();
      }
      return of('<html>Fast HTML</html>');
    });

    store.generateReport({
      subjectType: 'player',
      targetId: player.id,
      format: 'markdown',
    });
    TestBed.tick();
    expect(slowMarkdown$.observed).toBe(true);

    store.selectFormat('html');
    TestBed.tick();
    expect(slowMarkdown$.observed).toBe(false);
    expect(store.report()?.rawContent).toBe('<html>Fast HTML</html>');
  });

  it('should expose API error message when target report returns error', () => {
    matchReportSpy.mockReturnValueOnce(throwError(() => new Error('Partido no encontrado.')));

    store.generateReport({
      subjectType: 'match',
      targetId: '80211a0a-b3f6-4ed7-abb3-60cf5e184e61',
      format: 'html',
    });
    TestBed.tick();

    expect(store.error()).toBe('Partido no encontrado.');
  });
});
