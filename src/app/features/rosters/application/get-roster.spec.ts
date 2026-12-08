import { TestBed } from '@angular/core/testing';
import { GetRoster } from './get-roster';
import { RosterRepository } from '@rosters/domain/roster-repository';

describe('GetRoster', () => {
  let service: GetRoster;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        GetRoster,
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
    service = TestBed.inject(GetRoster);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
