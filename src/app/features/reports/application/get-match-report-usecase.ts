import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { ReportFormat } from '@reports/domain/report-model';
import { ReportRepository } from '@reports/domain/report-repository';

@Service({ autoProvided: false })
export class GetMatchReportUsecase {
  private readonly repository = inject(ReportRepository);

  execute(matchId: string, format: ReportFormat = 'markdown'): Observable<string> {
    return this.repository.getMatchReport(matchId, format);
  }
}
