import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatchForm } from './match-form';

describe('MatchForm', () => {
  let component: MatchForm;
  let fixture: ComponentFixture<MatchForm>;

  const teams = [
    {
      id: '11111111-1111-1111-1111-111111111111',
      name: 'Real Madrid CF',
      createdAt: '2026-11-25T01:00:00Z',
    },
    {
      id: '55555555-5555-5555-5555-555555555555',
      name: 'FC Barcelona',
      createdAt: '2026-11-25T01:00:00Z',
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MatchForm],
    }).compileComponents();

    fixture = TestBed.createComponent(MatchForm);
    fixture.componentRef.setInput('teams', teams);
    fixture.componentRef.setInput(
      'seasonId',
      'a7d846ec-314c-480f-9101-9b270efc89b1'
    );
    fixture.componentRef.setInput('submitSchedule', async () => undefined);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and start invalid', () => {
    expect(component).toBeTruthy();
    expect(component.matchForm().invalid()).toBe(true);
  });

  it('should reject same home and away team or non-positive matchday', () => {
    component.matchModel.set({
      homeTeamId: teams[0].id,
      awayTeamId: teams[0].id,
      kickoffAt: '2026-11-28T20:00',
      matchday: '0',
    });
    fixture.detectChanges();

    expect(component.matchForm.awayTeamId().invalid()).toBe(true);
    expect(component.matchForm.awayTeamId().errors()[0]?.kind).toBe('sameTeam');
    expect(component.matchForm.matchday().invalid()).toBe(true);
  });

  it('should be valid with distinct teams, valid kickoff and positive matchday', () => {
    component.matchModel.set({
      homeTeamId: teams[0].id,
      awayTeamId: teams[1].id,
      kickoffAt: '2026-11-28T20:00',
      matchday: '14',
    });
    fixture.detectChanges();

    expect(component.matchForm().valid()).toBe(true);
  });
});
