import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { StatisticsHttpAdapter } from './statistics-http-adapter';

describe('StatisticsHttpAdapter', () => {
  let adapter: StatisticsHttpAdapter;
  let httpTesting: HttpTestingController;

  const seasonId = 'a7d846ec-314c-480f-9101-9b270efc89b1';
  const teamId = '11111111-1111-1111-1111-111111111111';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        StatisticsHttpAdapter,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    adapter = TestBed.inject(StatisticsHttpAdapter);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should be created', () => {
    expect(adapter).toBeTruthy();
  });

  it('should fetch standings via GET /seasons/{seasonId}/standings', () => {
    let result: unknown;
    adapter.getStandings(seasonId).subscribe((res) => (result = res));

    const req = httpTesting.expectOne(`/seasons/${seasonId}/standings`);
    expect(req.request.method).toBe('GET');

    req.flush([
      {
        position: 1,
        team_id: teamId,
        played: 10,
        won: 8,
        drawn: 1,
        lost: 1,
        goals_for: 24,
        goals_against: 7,
        goal_difference: 17,
        points: 25,
      },
    ]);

    expect(result).toEqual([
      {
        position: 1,
        teamId,
        played: 10,
        won: 8,
        drawn: 1,
        lost: 1,
        goalsFor: 24,
        goalsAgainst: 7,
        goalDifference: 17,
        points: 25,
      },
    ]);
  });

  it('should fetch team season stats via GET /teams/{teamId}/statistics?season_id=...', () => {
    let result: unknown;
    adapter
      .getTeamSeasonStats(teamId, seasonId)
      .subscribe((res) => (result = res));

    const req = httpTesting.expectOne(
      (r) =>
        r.url === `/teams/${teamId}/statistics` &&
        r.params.get('season_id') === seasonId
    );
    expect(req.request.method).toBe('GET');

    req.flush({
      team_id: teamId,
      season_id: seasonId,
      matches_played: 10,
      wins: 8,
      draws: 1,
      losses: 1,
      goals_scored: 24,
      goals_conceded: 7,
      goal_difference: 17,
      points: 25,
      clean_sheets: 5,
      win_rate_percentage: 80.0,
      average_goals_scored: 2.4,
      average_goals_conceded: 0.7,
    });

    expect(result).toEqual({
      teamId,
      seasonId,
      matchesPlayed: 10,
      wins: 8,
      draws: 1,
      losses: 1,
      goalsScored: 24,
      goalsConceded: 7,
      goalDifference: 17,
      points: 25,
      cleanSheets: 5,
      winRatePercentage: 80.0,
      averageGoalsScored: 2.4,
      averageGoalsConceded: 0.7,
    });
  });
});
