import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { PlayerList } from './player-list';
import { PlayersStore } from '@players/presentation/state/players-store';

describe('PlayerList', () => {
  let component: PlayerList;
  let fixture: ComponentFixture<PlayerList>;
  let loadPlayersSpy: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    loadPlayersSpy = vi.fn();

    await TestBed.configureTestingModule({
      imports: [PlayerList],
      providers: [
        provideRouter([]),
        {
          provide: PlayersStore,
          useValue: {
            players: signal([]),
            playerCount: signal(0),
            isLoading: signal(false),
            error: signal(null),
            successMessage: signal(null),
            loadPlayers: loadPlayersSpy,
            createPlayer: async () => undefined,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PlayerList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load players on init', () => {
    expect(component).toBeTruthy();
    expect(loadPlayersSpy).toHaveBeenCalled();
  });
});
