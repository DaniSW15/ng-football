import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RosterForm } from './roster-form';

describe('RosterForm', () => {
  let component: RosterForm;
  let fixture: ComponentFixture<RosterForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RosterForm],
    }).compileComponents();

    fixture = TestBed.createComponent(RosterForm);
    fixture.componentRef.setInput('players', [
      {
        id: '44444444-4444-4444-4444-444444444444',
        firstName: 'Vinícius',
        lastName: 'Júnior',
        primaryPosition: 'FW',
        knownName: 'Vinicius Jr',
        birthDate: '2000-07-12',
        nationalityCode: 'BR',
        preferredFoot: 'right',
        heightCm: 176,
        createdAt: '2026-11-25T01:00:00Z',
      },
    ]);
    fixture.componentRef.setInput(
      'teamId',
      '11111111-1111-1111-1111-111111111111'
    );
    fixture.componentRef.setInput(
      'seasonId',
      'a7d846ec-314c-480f-9101-9b270efc89b1'
    );
    fixture.componentRef.setInput('submitRoster', async () => undefined);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and start invalid without player and startDate', () => {
    expect(component).toBeTruthy();
    expect(component.rosterForm().invalid()).toBe(true);
  });

  it('should reject shirtNumber out of range 1..99 and endDate before startDate', () => {
    component.rosterModel.set({
      playerId: '44444444-4444-4444-4444-444444444444',
      startDate: '2025-08-01',
      endDate: '2025-07-31',
      shirtNumber: '100',
    });
    fixture.detectChanges();

    expect(component.rosterForm.endDate().invalid()).toBe(true);
    expect(component.rosterForm.shirtNumber().invalid()).toBe(true);
  });

  it('should be valid when required fields are filled and optional fields are valid', () => {
    component.rosterModel.set({
      playerId: '44444444-4444-4444-4444-444444444444',
      startDate: '2025-08-01',
      endDate: '',
      shirtNumber: '7',
    });
    fixture.detectChanges();

    expect(component.rosterForm().valid()).toBe(true);
  });
});
