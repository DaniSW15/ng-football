import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { GetStandingsUsecase } from './get-standings-usecase';
import { StatisticsRepository } from '@statistics/domain/statistics-repository';

describe('GetStandingsUsecase', () => {
  it('should delegate getStandings to StatisticsRepository', () => {
    const getStandingsSpy = vi.fn().mockReturnValue(of([]));

    TestBed.configureTestingModule({
      providers: [
        GetStandingsUsecase,
        {
          provide: StatisticsRepository,
          useValue: { getStandings: getStandingsSpy },
        },
      ],
    });

    const usecase = TestBed.inject(GetStandingsUsecase);
    usecase.execute('season-1').subscribe();

    expect(getStandingsSpy).toHaveBeenCalledWith('season-1');
  });
});
