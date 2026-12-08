import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RosterCard } from './roster-card';
import { Roster } from '@rosters/domain/roster-model';

describe('RosterCard', () => {
  let component: RosterCard;
  let fixture: ComponentFixture<RosterCard>;

  const activeMembership: Roster = {
    id: '55555555-5555-5555-5555-555555555555',
    playerId: '44444444-4444-4444-4444-444444444444',
    teamId: '11111111-1111-1111-1111-111111111111',
    seasonId: 'a7d846ec-314c-480f-9101-9b270efc89b1',
    startDate: '2025-08-01',
    endDate: null,
    shirtNumber: 7,
    createdAt: '2026-11-25T01:00:00Z',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RosterCard],
    }).compileComponents();

    fixture = TestBed.createComponent(RosterCard);
    fixture.componentRef.setInput('membership', activeMembership);
    fixture.componentRef.setInput('player', {
      id: activeMembership.playerId,
      firstName: 'Vinícius',
      lastName: 'Júnior',
      primaryPosition: 'FW',
      knownName: 'Vinicius Jr',
      birthDate: '2000-07-12',
      nationalityCode: 'BR',
      preferredFoot: 'right',
      heightCm: 176,
      createdAt: '2026-11-25T01:00:00Z',
    });
    fixture.componentRef.setInput('submitClose', async () => undefined);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and resolve player display name', () => {
    expect(component).toBeTruthy();
    expect(component.getPlayerName()).toBe('Vinicius Jr');
    expect(component.formatDate('2025-08-01')).toBe('01 ago 2025');
  });

  it('should validate close endDate against startDate', () => {
    component.startClose();
    expect(component.closing()).toBe(true);

    component.closeModel.set({
      startDate: '2025-08-01',
      endDate: '2025-07-15',
    });
    fixture.detectChanges();

    expect(component.closeForm.endDate().invalid()).toBe(true);
    expect(component.closeForm.endDate().errors()[0]?.kind).toBe('dateRange');
  });
});
