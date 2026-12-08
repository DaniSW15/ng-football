import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { GetMatchEventsUsecase } from './get-match-events-usecase';
import { MatchEventRepository } from '@match-events/domain/match-event-repository';

describe('GetMatchEventsUsecase', () => {
  it('should delegate getByMatchId to MatchEventRepository', () => {
    const getByMatchIdSpy = vi.fn().mockReturnValue(of([]));

    TestBed.configureTestingModule({
      providers: [
        GetMatchEventsUsecase,
        {
          provide: MatchEventRepository,
          useValue: { getByMatchId: getByMatchIdSpy },
        },
      ],
    });

    TestBed.inject(GetMatchEventsUsecase).execute('match-1').subscribe();
    expect(getByMatchIdSpy).toHaveBeenCalledWith('match-1');
  });
});
