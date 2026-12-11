import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ReportHttpAdapter } from './report-http-adapter';

describe('ReportHttpAdapter', () => {
  let adapter: ReportHttpAdapter;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ReportHttpAdapter, provideHttpClient(), provideHttpClientTesting()],
    });
    adapter = TestBed.inject(ReportHttpAdapter);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should request player dossier with format=markdown by default', () => {
    let result: string | undefined;
    adapter.getPlayerReport('player-1').subscribe((res) => (result = res));

    const req = httpTesting.expectOne(
      (r) => r.url === '/reports/players/player-1' && r.params.get('format') === 'markdown',
    );
    expect(req.request.method).toBe('GET');
    expect(req.request.responseType).toBe('text');
    req.flush('# Executive Scouting Dossier');

    expect(result).toBe('# Executive Scouting Dossier');
  });

  it('should request match technical report with format=html', () => {
    let result: string | undefined;
    adapter.getMatchReport('match-1', 'html').subscribe((res) => (result = res));

    const req = httpTesting.expectOne(
      (r) => r.url === '/reports/matches/match-1' && r.params.get('format') === 'html',
    );
    expect(req.request.method).toBe('GET');
    expect(req.request.responseType).toBe('text');
    req.flush('<html><body>Match</body></html>');

    expect(result).toBe('<html><body>Match</body></html>');
  });

  it('should request agent session executive brief with format=json', () => {
    let result: string | undefined;
    adapter.getAgentSessionReport('session-1', 'json').subscribe((res) => (result = res));

    const req = httpTesting.expectOne(
      (r) => r.url === '/reports/agents/sessions/session-1' && r.params.get('format') === 'json',
    );
    expect(req.request.method).toBe('GET');
    expect(req.request.responseType).toBe('text');
    req.flush('{"session":{"id":"session-1"}}');

    expect(result).toBe('{"session":{"id":"session-1"}}');
  });
});
