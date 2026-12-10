import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { PlayersStore } from './players-store';
import { GetPlayers } from '@players/application/get-players';
import { GetPlayer } from '@players/application/get-player';
import { CreatePlayer } from '@players/application/create-player';
import { UpdatePlayer } from '@players/application/update-player';
import { Player } from '@players/domain/player-model';

describe('PlayersStore', () => {
  let store: PlayersStore;
  let getPlayersSpy: ReturnType<typeof vi.fn>;
  let updateSpy: ReturnType<typeof vi.fn>;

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

  beforeEach(() => {
    getPlayersSpy = vi.fn(() => of([mockPlayer]));
    updateSpy = vi.fn(() => of({ ...mockPlayer, knownName: 'Vini Jr' }));

    TestBed.configureTestingModule({
      providers: [
        PlayersStore,
        { provide: GetPlayers, useValue: { execute: getPlayersSpy } },
        { provide: GetPlayer, useValue: { execute: () => of(mockPlayer) } },
        { provide: CreatePlayer, useValue: { execute: () => of(mockPlayer) } },
        { provide: UpdatePlayer, useValue: { execute: updateSpy } },
      ],
    });
    store = TestBed.inject(PlayersStore);
  });

  it('should be created and load players with filters', () => {
    expect(store).toBeTruthy();

    store.loadPlayers({ search: 'Vini', position: 'FW' });

    expect(getPlayersSpy).toHaveBeenCalledWith({
      search: 'Vini',
      position: 'FW',
    });
    expect(store.players()).toEqual([mockPlayer]);
  });

  it('should load a single player by id', () => {
    store.loadPlayerById(mockPlayer.id);

    expect(store.selectedPlayer()).toEqual(mockPlayer);
  });

  it('should update player in list and selectedPlayer on updatePlayer', async () => {
    store.players.set([mockPlayer]);
    store.selectedPlayer.set(mockPlayer);

    const result = await store.updatePlayer(mockPlayer.id, {
      knownName: 'Vini Jr',
    });

    expect(result).toBeUndefined();
    expect(store.players()[0].knownName).toBe('Vini Jr');
    expect(store.selectedPlayer()?.knownName).toBe('Vini Jr');
  });

  it('should return serverError when updatePlayer fails', async () => {
    updateSpy.mockReturnValueOnce(
      throwError(() => new Error('No tienes permiso para realizar esta acción.')),
    );

    const result = await store.updatePlayer(mockPlayer.id, {
      knownName: 'Vini Jr',
    });

    expect(result).toEqual({
      kind: 'serverError',
      message: 'No tienes permiso para realizar esta acción.',
    });
    expect(store.error()).toBe('No tienes permiso para realizar esta acción.');
  });
});
