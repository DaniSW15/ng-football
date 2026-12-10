import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MatchCard } from './match-card';
import { Match } from '@matches/domain/match-model';

describe('MatchCard', () => {
  let component: MatchCard;
  let fixture: ComponentFixture<MatchCard>;

  const mockMatch: Match = {
    id: '80211a0a-b3f6-4ed7-abb3-60cf5e184e61',
    seasonId: 'a7d846ec-314c-480f-9101-9b270efc89b1',
    homeTeamId: '11111111-1111-1111-1111-111111111111',
    awayTeamId: '55555555-5555-5555-5555-555555555555',
    kickoffAt: '2026-11-28T20:00:00Z',
    status: 'live',
    matchday: 14,
    score: { home: 2, away: 1 },
    version: 3,
    createdAt: '2026-11-25T01:00:00Z',
    updatedAt: '2026-11-28T21:10:00Z',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MatchCard],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(MatchCard);
    fixture.componentRef.setInput('match', mockMatch);
    fixture.componentRef.setInput(
      'teamById',
      new Map([
        [
          mockMatch.homeTeamId,
          {
            id: mockMatch.homeTeamId,
            name: 'Real Madrid CF',
            createdAt: '2026-11-25T01:00:00Z',
          },
        ],
        [
          mockMatch.awayTeamId,
          {
            id: mockMatch.awayTeamId,
            name: 'FC Barcelona',
            createdAt: '2026-11-25T01:00:00Z',
          },
        ],
      ]),
    );
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and resolve team names and status label', () => {
    expect(component).toBeTruthy();
    expect(component.getTeamName(mockMatch.homeTeamId)).toBe('Real Madrid CF');
    expect(component.getStatusText()).toBe('En vivo');
  });
});
