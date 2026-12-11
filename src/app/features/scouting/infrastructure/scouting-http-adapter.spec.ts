import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ScoutingHttpAdapter } from './scouting-http-adapter';

describe('ScoutingHttpAdapter', () => {
  let adapter: ScoutingHttpAdapter;
  let httpTesting: HttpTestingController;

  const sampleDto = {
    id: 'rep-1',
    title: 'Scouting: Extremo izquierdo desequilibrante',
    content: 'Jugador con gran aceleración en primeros metros y 1v1.',
    player_id: '44444444-4444-4444-4444-444444444444',
    match_id: null,
    author: 'Chief Scout',
    summary: 'Perfil élite en transiciones',
    tags: ['1v1', 'winger'],
    created_at: '2026-11-25T01:00:00Z',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ScoutingHttpAdapter, provideHttpClient(), provideHttpClientTesting()],
    });
    adapter = TestBed.inject(ScoutingHttpAdapter);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should list reports with limit param via GET /scouting/reports', () => {
    let result: unknown;
    adapter.getReports(25).subscribe((res) => (result = res));

    const req = httpTesting.expectOne(
      (r) => r.url === '/scouting/reports' && r.params.get('limit') === '25',
    );
    expect(req.request.method).toBe('GET');
    req.flush([sampleDto]);

    expect(result).toEqual([
      {
        id: 'rep-1',
        title: sampleDto.title,
        content: sampleDto.content,
        playerId: sampleDto.player_id,
        matchId: null,
        author: 'Chief Scout',
        summary: 'Perfil élite en transiciones',
        tags: ['1v1', 'winger'],
        createdAt: '2026-11-25T01:00:00Z',
      },
    ]);
  });

  it('should create a report via POST /scouting/reports', () => {
    let result: unknown;
    adapter
      .createReport({
        title: sampleDto.title,
        content: sampleDto.content,
        playerId: sampleDto.player_id,
        matchId: null,
        author: 'Chief Scout',
        summary: sampleDto.summary,
        tags: ['1v1', 'winger'],
      })
      .subscribe((res) => (result = res));

    const req = httpTesting.expectOne('/scouting/reports');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      title: sampleDto.title,
      content: sampleDto.content,
      player_id: sampleDto.player_id,
      match_id: null,
      author: 'Chief Scout',
      summary: sampleDto.summary,
      tags: ['1v1', 'winger'],
    });
    req.flush(sampleDto);

    expect(result).toMatchObject({ id: 'rep-1', playerId: sampleDto.player_id });
  });

  it('should fetch single report via GET /scouting/reports/{id}', () => {
    let result: unknown;
    adapter.getReportById('rep-1').subscribe((res) => (result = res));

    const req = httpTesting.expectOne('/scouting/reports/rep-1');
    expect(req.request.method).toBe('GET');
    req.flush(sampleDto);

    expect(result).toMatchObject({ id: 'rep-1', author: 'Chief Scout' });
  });

  it('should run semantic search via POST /scouting/reports/search', () => {
    let result: unknown;
    adapter
      .searchReports({
        query: 'extremo veloz 1v1',
        topK: 5,
        playerId: sampleDto.player_id,
      })
      .subscribe((res) => (result = res));

    const req = httpTesting.expectOne('/scouting/reports/search');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      query: 'extremo veloz 1v1',
      top_k: 5,
      player_id: sampleDto.player_id,
    });
    req.flush([{ report: sampleDto, score: 0.9142 }]);

    expect(result).toEqual([
      {
        report: {
          id: 'rep-1',
          title: sampleDto.title,
          content: sampleDto.content,
          playerId: sampleDto.player_id,
          matchId: null,
          author: 'Chief Scout',
          summary: 'Perfil élite en transiciones',
          tags: ['1v1', 'winger'],
          createdAt: '2026-11-25T01:00:00Z',
        },
        score: 0.9142,
      },
    ]);
  });
});
