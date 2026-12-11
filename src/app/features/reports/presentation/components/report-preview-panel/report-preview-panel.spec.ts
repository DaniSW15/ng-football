import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GeneratedReport } from '@reports/domain/report-model';
import { ReportPreviewPanel } from './report-preview-panel';

describe('ReportPreviewPanel', () => {
  let fixture: ComponentFixture<ReportPreviewPanel>;

  const baseReport: GeneratedReport = {
    subjectType: 'player',
    targetId: '44444444-4444-4444-4444-444444444444',
    format: 'markdown',
    rawContent: '# Executive Scouting Dossier',
    parsedJson: null,
    generatedAt: '2026-11-25T01:00:00Z',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReportPreviewPanel],
    }).compileComponents();

    fixture = TestBed.createComponent(ReportPreviewPanel);
  });

  it('should render empty state when no report is generated', () => {
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Generar Dossier');
  });

  it('should render markdown and emit formatChanged on format toggle buttons', () => {
    const formatSpy = vi.fn();
    fixture.componentInstance.formatChanged.subscribe(formatSpy);

    fixture.componentRef.setInput('report', baseReport);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.markdown-viewer')?.textContent).toContain(
      '# Executive Scouting Dossier',
    );

    const pills = fixture.nativeElement.querySelectorAll(
      '.btn-pill',
    ) as NodeListOf<HTMLButtonElement>;
    pills[1].click();
    expect(formatSpy).toHaveBeenCalledWith('html');
  });

  it('should render sanitized sandboxed iframe for HTML format and summary cards for JSON format', () => {
    fixture.componentRef.setInput('report', {
      ...baseReport,
      format: 'html',
      rawContent:
        '<!DOCTYPE html><html><body><h1>Dark Dossier</h1><script>evil()</script></body></html>',
    });
    fixture.detectChanges();

    const iframe = fixture.nativeElement.querySelector('iframe') as HTMLIFrameElement;
    expect(iframe).toBeTruthy();
    expect(iframe.getAttribute('sandbox')).toBe('');

    fixture.componentRef.setInput('report', {
      ...baseReport,
      format: 'json',
      rawContent: '{"player":{"name":"Pedri","position":"MF","team_name":"FC Barcelona"}}',
      parsedJson: { player: { name: 'Pedri', position: 'MF', team_name: 'FC Barcelona' } },
    });
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Pedri');
    expect(text).toContain('FC Barcelona');
  });
});
