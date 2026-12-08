import { TestBed } from '@angular/core/testing';
import { CreateRoster } from './create-roster';
import { RosterRepository } from '@rosters/domain/roster-repository';

describe('CreateRoster', () => {
  let service: CreateRoster;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        CreateRoster,
        {
          provide: RosterRepository,
          useValue: {
            create: () => {},
            getByTeamId: () => {},
            update: () => {},
          },
        },
      ],
    });
    service = TestBed.inject(CreateRoster);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
