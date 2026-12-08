import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { RecordMatchEventUsecase } from './record-match-event-usecase';
import { MatchEventRepository } from '@match-events/domain/match-event-repository';

describe('RecordMatchEventUsecase', () => {
  it('should delegate record to MatchEventRepository', () => {
    const recordSpy = vi.fn().mockReturnValue(of({ id: 'evt-1' }));

    TestBed.configureTestingModule({
      providers: [
        RecordMatchEventUsecase,
        {
          provide: MatchEventRepository,
          useValue: { record: recordSpy },
        },
      ],
    });

    const payload = {
      eventType: 'goal' as const,
      minute: 45,
      extraMinute: 0,
      teamId: null,
      playerId: null,
      relatedPlayerId: null,
      detail: null,
    };

    TestBed.inject(RecordMatchEventUsecase)
      .execute('match-1', payload)
      .subscribe();
    expect(recordSpy).toHaveBeenCalledWith('match-1', payload);
  });
});
