import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatchTimeline } from './match-timeline';

describe('MatchTimeline', () => {
  let fixture: ComponentFixture<MatchTimeline>;
  let component: MatchTimeline;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MatchTimeline],
    }).compileComponents();

    fixture = TestBed.createComponent(MatchTimeline);
    component = fixture.componentInstance;

    fixture.componentRef.setInput(
      'teamById',
      new Map([
        ['team-1', { id: 'team-1', name: 'Real Madrid', createdAt: '2026-01-01T00:00:00Z' }],
      ]),
    );
    fixture.componentRef.setInput(
      'playerById',
      new Map([
        [
          'player-1',
          {
            id: 'player-1',
            firstName: 'Kylian',
            lastName: 'Mbappé',
            primaryPosition: 'FW' as const,
            knownName: null,
            birthDate: null,
            nationalityCode: null,
            preferredFoot: null,
            heightCm: null,
            createdAt: '2026-01-01T00:00:00Z',
          },
        ],
      ]),
    );
    fixture.componentRef.setInput('events', [
      {
        id: 'evt-1',
        matchId: 'match-1',
        eventType: 'goal',
        minute: 67,
        extraMinute: 2,
        teamId: 'team-1',
        playerId: 'player-1',
        relatedPlayerId: null,
        detail: { xg: 0.42 },
        createdAt: '2026-11-28T21:20:00Z',
      },
    ]);
    fixture.detectChanges();
  });

  it('should display event minute, label, team, player and emit deleteEvent', () => {
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain("67+2'");
    expect(text).toContain('Gol');
    expect(text).toContain('Real Madrid');
    expect(text).toContain('Kylian Mbappé');
    expect(text).toContain('xg: 0.42');

    const emitSpy = vi.spyOn(component.deleteEvent, 'emit');
    const delBtn = fixture.nativeElement.querySelector('.btn-delete') as HTMLButtonElement;
    delBtn.click();

    expect(emitSpy).toHaveBeenCalledWith('evt-1');
  });
});
