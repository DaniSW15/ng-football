import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { ReportFormat } from '@reports/domain/report-model';
import { ReportRepository } from '@reports/domain/report-repository';

@Service({ autoProvided: false })
export class GetAgentSessionReportUsecase {
  private readonly repository = inject(ReportRepository);

  execute(sessionId: string, format: ReportFormat = 'markdown'): Observable<string> {
    return this.repository.getAgentSessionReport(sessionId, format);
  }
}
