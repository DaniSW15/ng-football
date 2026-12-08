import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TeamStatsCard } from './team-stats-card';

describe('TeamStatsCard', () => {
  let fixture: ComponentFixture<TeamStatsCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TeamStatsCard],
    }).compileComponents();

    fixture = TestBed.createComponent(TeamStatsCard);
    fixture.componentRef.setInput('teamName', 'Real Madrid');
    fixture.componentRef.setInput('stats', {
      teamId: 'team-1',
      seasonId: 'season-1',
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
    fixture.detectChanges();
  });

  it('should render team season metrics and averages', () => {
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Real Madrid');
    expect(text).toContain('25');
    expect(text).toContain('8 / 1 / 1');
    expect(text).toContain('80.0%');
    expect(text).toContain('2.40');
    expect(text).toContain('0.70');
  });
});
