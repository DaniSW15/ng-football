import { TestBed } from '@angular/core/testing';
import { UpdateRoster } from './update-roster';
import { RosterRepository } from '@rosters/domain/roster-repository';

describe('UpdateRoster', () => {
  let service: UpdateRoster;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        UpdateRoster,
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
    service = TestBed.inject(UpdateRoster);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
