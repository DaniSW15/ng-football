import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PlayerCard } from './player-card';
import { Player } from '@players/domain/player-model';

describe('PlayerCard', () => {
  let component: PlayerCard;
  let fixture: ComponentFixture<PlayerCard>;

  const mockPlayer: Player = {
    id: '44444444-4444-4444-4444-444444444444',
    firstName: 'Vinícius',
    lastName: 'Paixão de Oliveira Júnior',
    primaryPosition: 'FW',
    knownName: 'Vinicius Jr',
    birthDate: '2000-07-12',
    nationalityCode: 'BR',
    preferredFoot: 'right',
    heightCm: 176,
    createdAt: '2026-11-25T01:00:00Z',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlayerCard],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(PlayerCard);
    fixture.componentRef.setInput('player', mockPlayer);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and display knownName and formatted birth date', () => {
    expect(component).toBeTruthy();
    expect(component.getDisplayName()).toBe('Vinicius Jr');
    expect(component.formatBirthDate('2000-07-12')).toBe('12 jul 2000');
  });
});
