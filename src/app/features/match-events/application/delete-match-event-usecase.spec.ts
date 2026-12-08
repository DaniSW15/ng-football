import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { DeleteMatchEventUsecase } from './delete-match-event-usecase';
import { MatchEventRepository } from '@match-events/domain/match-event-repository';

describe('DeleteMatchEventUsecase', () => {
  it('should delegate delete to MatchEventRepository', () => {
    const deleteSpy = vi.fn().mockReturnValue(of(void 0));

    TestBed.configureTestingModule({
      providers: [
        DeleteMatchEventUsecase,
        {
          provide: MatchEventRepository,
          useValue: { delete: deleteSpy },
        },
      ],
    });

    TestBed.inject(DeleteMatchEventUsecase).execute('evt-1').subscribe();
    expect(deleteSpy).toHaveBeenCalledWith('evt-1');
  });
});
