import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ScoutingRepository } from '@scouting/domain/scouting-repository';
import { GetScoutingReportsUsecase } from './get-scouting-reports-usecase';
import { GetScoutingReportUsecase } from './get-scouting-report-usecase';
import { CreateScoutingReportUsecase } from './create-scouting-report-usecase';
import { SearchScoutingReportsUsecase } from './search-scouting-reports-usecase';

describe('Scouting Application Usecases', () => {
  const repoMock = {
    getReports: vi.fn().mockReturnValue(of([])),
    getReportById: vi.fn().mockReturnValue(of({})),
    createReport: vi.fn().mockReturnValue(of({})),
    searchReports: vi.fn().mockReturnValue(of([])),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: ScoutingRepository, useValue: repoMock },
        GetScoutingReportsUsecase,
        GetScoutingReportUsecase,
        CreateScoutingReportUsecase,
        SearchScoutingReportsUsecase,
      ],
    });
  });

  it('should delegate all scouting operations to ScoutingRepository', () => {
    TestBed.inject(GetScoutingReportsUsecase).execute(20).subscribe();
    TestBed.inject(GetScoutingReportUsecase).execute('rep-1').subscribe();
    TestBed.inject(CreateScoutingReportUsecase)
      .execute({
        title: 'Informe',
        content: 'Contenido detallado del jugador',
        playerId: null,
        matchId: null,
        author: 'Chief Scout',
        summary: null,
        tags: [],
      })
      .subscribe();
    TestBed.inject(SearchScoutingReportsUsecase)
      .execute({ query: 'veloz', topK: 5, playerId: null })
      .subscribe();

    expect(repoMock.getReports).toHaveBeenCalledWith(20);
    expect(repoMock.getReportById).toHaveBeenCalledWith('rep-1');
    expect(repoMock.createReport).toHaveBeenCalledTimes(1);
    expect(repoMock.searchReports).toHaveBeenCalledWith({
      query: 'veloz',
      topK: 5,
      playerId: null,
    });
  });
});
