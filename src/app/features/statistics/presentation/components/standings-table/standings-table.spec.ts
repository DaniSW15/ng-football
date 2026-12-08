import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StandingsTable } from './standings-table';

describe('StandingsTable', () => {
  let fixture: ComponentFixture<StandingsTable>;
  let component: StandingsTable;

  const teamMap = new Map([
    [
      'team-1',
      { id: 'team-1', name: 'Real Madrid', createdAt: '2026-01-01T00:00:00Z' },
    ],
    [
      'team-2',
      { id: 'team-2', name: 'FC Barcelona', createdAt: '2026-01-01T00:00:00Z' },
    ],
  ]);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StandingsTable],
    }).compileComponents();

    fixture = TestBed.createComponent(StandingsTable);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('rows', [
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
      {
        position: 2,
        teamId: 'team-2',
        played: 10,
        won: 7,
        drawn: 2,
        lost: 1,
        goalsFor: 20,
        goalsAgainst: 8,
        goalDifference: 12,
        points: 23,
      },
    ]);
    fixture.componentRef.setInput('teamById', teamMap);
    fixture.componentRef.setInput('selectedTeamId', 'team-1');
    fixture.detectChanges();
  });

  it('should render standings rows with team names and emit teamSelected on click', () => {
    const emitSpy = vi.spyOn(component.teamSelected, 'emit');
    const buttons = fixture.nativeElement.querySelectorAll(
      '.team-select-btn'
    ) as NodeListOf<HTMLButtonElement>;

    expect(buttons.length).toBe(2);
    expect(buttons[0].textContent).toContain('Real Madrid');
    expect(buttons[0].getAttribute('aria-pressed')).toBe('true');
    expect(buttons[1].getAttribute('aria-pressed')).toBe('false');

    buttons[1].click();
    expect(emitSpy).toHaveBeenCalledWith('team-2');
  });
});
