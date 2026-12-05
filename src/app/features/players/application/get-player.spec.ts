import { TestBed } from '@angular/core/testing';
import { GetPlayer } from './get-player';
import { PlayerRepository } from '@players/domain/player-repository';

describe('GetPlayer', () => {
  let service: GetPlayer;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        GetPlayer,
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
    service = TestBed.inject(GetPlayer);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
