import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { GetTeamSeasonStatsUsecase } from './get-team-season-stats-usecase';
import { StatisticsRepository } from '@statistics/domain/statistics-repository';

describe('GetTeamSeasonStatsUsecase', () => {
  it('should delegate getTeamSeasonStats to StatisticsRepository', () => {
    const getTeamSeasonStatsSpy = vi.fn().mockReturnValue(of(null));

    TestBed.configureTestingModule({
      providers: [
        GetTeamSeasonStatsUsecase,
        {
          provide: StatisticsRepository,
          useValue: { getTeamSeasonStats: getTeamSeasonStatsSpy },
        },
      ],
    });

    const usecase = TestBed.inject(GetTeamSeasonStatsUsecase);
    usecase.execute('team-1', 'season-1').subscribe();

    expect(getTeamSeasonStatsSpy).toHaveBeenCalledWith('team-1', 'season-1');
  });
});
