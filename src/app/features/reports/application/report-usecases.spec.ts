import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ReportRepository } from '@reports/domain/report-repository';
import { GetPlayerReportUsecase } from './get-player-report-usecase';
import { GetMatchReportUsecase } from './get-match-report-usecase';
import { GetAgentSessionReportUsecase } from './get-agent-session-report-usecase';

describe('Reports Application Usecases', () => {
  const repoMock = {
    getPlayerReport: vi.fn().mockReturnValue(of('# Player')),
    getMatchReport: vi.fn().mockReturnValue(of('<html>Match</html>')),
    getAgentSessionReport: vi.fn().mockReturnValue(of('{"session":{}}')),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        { provide: ReportRepository, useValue: repoMock },
        GetPlayerReportUsecase,
        GetMatchReportUsecase,
        GetAgentSessionReportUsecase,
      ],
    });
  });

  it('should delegate all report queries to ReportRepository with target format', () => {
    TestBed.inject(GetPlayerReportUsecase).execute('player-1', 'markdown').subscribe();
    TestBed.inject(GetMatchReportUsecase).execute('match-1', 'html').subscribe();
    TestBed.inject(GetAgentSessionReportUsecase).execute('session-1', 'json').subscribe();

    expect(repoMock.getPlayerReport).toHaveBeenCalledWith('player-1', 'markdown');
    expect(repoMock.getMatchReport).toHaveBeenCalledWith('match-1', 'html');
    expect(repoMock.getAgentSessionReport).toHaveBeenCalledWith('session-1', 'json');
  });
});
