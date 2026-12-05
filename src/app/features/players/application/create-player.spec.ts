import { TestBed } from '@angular/core/testing';
import { CreatePlayer } from './create-player';
import { PlayerRepository } from '@players/domain/player-repository';

describe('CreatePlayer', () => {
  let service: CreatePlayer;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        CreatePlayer,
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
    service = TestBed.inject(CreatePlayer);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
