import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ScoutingReportCard } from './scouting-report-card';

describe('ScoutingReportCard', () => {
  let fixture: ComponentFixture<ScoutingReportCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ScoutingReportCard],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ScoutingReportCard);
    fixture.componentRef.setInput('report', {
      id: 'rep-1',
      title: 'Scouting: Extremo izquierdo',
      content: 'Gran aceleración y 1v1 en banda izquierda.',
      playerId: 'player-1',
      matchId: null,
      author: 'Chief Scout',
      summary: 'Perfil élite',
      tags: ['1v1', 'winger'],
      createdAt: '2026-11-25T01:00:00Z',
    });
    fixture.componentRef.setInput(
      'playerById',
      new Map([
        [
          'player-1',
          {
            id: 'player-1',
            firstName: 'Vinicius',
            lastName: 'Junior',
            primaryPosition: 'FW' as const,
            knownName: 'Vini Jr.',
            birthDate: null,
            nationalityCode: 'BR',
            preferredFoot: 'right' as const,
            heightCm: 176,
            createdAt: '2026-11-25T01:00:00Z',
          },
        ],
      ]),
    );
    fixture.componentRef.setInput('score', 0.9142);
    fixture.detectChanges();
  });

  it('should render title, similarity score, player name, and tags', () => {
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Scouting: Extremo izquierdo');
    expect(text).toContain('91.4%');
    expect(text).toContain('Vini Jr.');
    expect(text).toContain('#1v1');
    expect(fixture.nativeElement.querySelector('meter')).toBeTruthy();
  });
});
