import { TestBed } from '@angular/core/testing';
import { GetPlayers } from './get-players';
import { PlayerRepository } from '@players/domain/player-repository';

describe('GetPlayers', () => {
  let service: GetPlayers;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        GetPlayers,
        {
          provide: PlayerRepository,
          useValue: {
            getAll: () => {},
            getById: () => {},
            create: () => {},
            update: () => {},
          },
        },
      ],
    });
    service = TestBed.inject(GetPlayers);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
