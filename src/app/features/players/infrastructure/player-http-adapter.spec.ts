import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { PlayerHttpAdapter } from './player-http-adapter';

describe('PlayerHttpAdapter', () => {
  let adapter: PlayerHttpAdapter;
  let httpTesting: HttpTestingController;

  const sampleDto = {
    id: '44444444-4444-4444-4444-444444444444',
    first_name: 'Vinícius',
    last_name: 'Paixão de Oliveira Júnior',
    primary_position: 'FW' as const,
    known_name: 'Vinicius Jr',
    birth_date: '2000-07-12',
    nationality_code: 'BR',
    preferred_foot: 'right' as const,
    height_cm: 176,
    created_at: '2026-11-25T01:00:00Z',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        PlayerHttpAdapter,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    adapter = TestBed.inject(PlayerHttpAdapter);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should be created', () => {
    expect(adapter).toBeTruthy();
  });

  it('should list players with optional search and position query params', () => {
    let result: unknown;
    adapter
      .getAll({ search: '  Vini ', position: 'FW' })
      .subscribe((res) => (result = res));

    const req = httpTesting.expectOne(
      (r) =>
        r.url === '/players' &&
        r.params.get('search') === 'Vini' &&
        r.params.get('position') === 'FW'
    );
    expect(req.request.method).toBe('GET');
    req.flush([sampleDto]);

    expect(result).toEqual([
      {
        id: '44444444-4444-4444-4444-444444444444',
        firstName: 'Vinícius',
        lastName: 'Paixão de Oliveira Júnior',
        primaryPosition: 'FW',
        knownName: 'Vinicius Jr',
        birthDate: '2000-07-12',
        nationalityCode: 'BR',
        preferredFoot: 'right',
        heightCm: 176,
        createdAt: '2026-11-25T01:00:00Z',
      },
    ]);
  });

  it('should get a player by id via GET /players/{id}', () => {
    let result: unknown;
    adapter.getById(sampleDto.id).subscribe((res) => (result = res));

    const req = httpTesting.expectOne(`/players/${sampleDto.id}`);
    expect(req.request.method).toBe('GET');
    req.flush(sampleDto);

    expect(result).toMatchObject({
      id: sampleDto.id,
      knownName: 'Vinicius Jr',
    });
  });

  it('should create a player via POST /players and normalize optional blank fields to null', () => {
    let result: unknown;
    adapter
      .create({
        firstName: ' Vinícius ',
        lastName: ' Júnior ',
        primaryPosition: 'FW',
        knownName: '   ',
        birthDate: '',
        nationalityCode: 'br',
        preferredFoot: null,
        heightCm: null,
      })
      .subscribe((res) => (result = res));

    const req = httpTesting.expectOne('/players');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      first_name: 'Vinícius',
      last_name: 'Júnior',
      primary_position: 'FW',
      known_name: null,
      birth_date: null,
      nationality_code: 'BR',
      preferred_foot: null,
      height_cm: null,
    });

    req.flush(sampleDto);
    expect(result).toMatchObject({ firstName: 'Vinícius' });
  });

  it('should update a player via PATCH /players/{id} omitting undefined fields', () => {
    let result: unknown;
    adapter
      .update(sampleDto.id, {
        knownName: ' Vini Jr ',
        heightCm: 177,
      })
      .subscribe((res) => (result = res));

    const req = httpTesting.expectOne(`/players/${sampleDto.id}`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({
      known_name: 'Vini Jr',
      height_cm: 177,
    });

    req.flush({ ...sampleDto, known_name: 'Vini Jr', height_cm: 177 });
    expect(result).toMatchObject({ knownName: 'Vini Jr', heightCm: 177 });
  });
});
