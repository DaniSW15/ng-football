import { TestBed } from '@angular/core/testing';
import { UpdatePlayer } from './update-player';
import { PlayerRepository } from '@players/domain/player-repository';

describe('UpdatePlayer', () => {
  let service: UpdatePlayer;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        UpdatePlayer,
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
    service = TestBed.inject(UpdatePlayer);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
