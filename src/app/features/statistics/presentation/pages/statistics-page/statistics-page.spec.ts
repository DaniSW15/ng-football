import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { StatisticsPage } from './statistics-page';
import { StatisticsStore } from '@statistics/presentation/state/statistics-store';

describe('StatisticsPage', () => {
  let fixture: ComponentFixture<StatisticsPage>;
  let loadSpy: ReturnType<typeof vi.fn>;
  let refreshSpy: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    loadSpy = vi.fn();
    refreshSpy = vi.fn();

    await TestBed.configureTestingModule({
      imports: [StatisticsPage],
      providers: [
        {
          provide: StatisticsStore,
          useValue: {
            competitions: signal([
              {
                id: 'comp-1',
                name: 'Liga 1',
                competitionType: 'league',
                scope: 'domestic',
                countryCode: 'ES',
                createdAt: '2026-01-01T00:00:00Z',
              },
            ]),
            seasons: signal([
              {
                id: 'season-1',
                competitionId: 'comp-1',
                name: '2026/27',
                startDate: '2026-08-01',
                endDate: '2027-05-30',
                status: 'active',
                createdAt: '2026-01-01T00:00:00Z',
              },
            ]),
            teams: signal([
              {
                id: 'team-1',
                name: 'Real Madrid',
                createdAt: '2026-01-01T00:00:00Z',
              },
            ]),
            selectedCompetitionId: signal('comp-1'),
            selectedSeasonId: signal('season-1'),
            selectedTeamId: signal('team-1'),
            standings: signal([
              {
                position: 1,
                teamId: 'team-1',
                played: 10,
                won: 8,
                drawn: 1,
                lost: 1,
                goalsFor: 24,
                goalsAgainst: 7,
                goalDifference: 17,
                points: 25,
              },
            ]),
            teamStats: signal(null),
            teamById: signal(
              new Map([
                [
                  'team-1',
                  {
                    id: 'team-1',
                    name: 'Real Madrid',
                    createdAt: '2026-01-01T00:00:00Z',
                  },
                ],
              ])
            ),
            isLoading: signal(false),
            isTeamStatsLoading: signal(false),
            error: signal(null),
            teamStatsError: signal(null),
            loadReferenceData: loadSpy,
            selectCompetition: vi.fn(),
            selectSeason: vi.fn(),
            selectTeam: vi.fn(),
            refresh: refreshSpy,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(StatisticsPage);
    fixture.detectChanges();
  });

  it('should load reference data on init and trigger refresh when button is clicked', () => {
    expect(loadSpy).toHaveBeenCalledTimes(1);

    const refreshBtn = fixture.nativeElement.querySelector(
      '.btn-refresh'
    ) as HTMLButtonElement;
    refreshBtn.click();
    expect(refreshSpy).toHaveBeenCalledTimes(1);
  });
});
