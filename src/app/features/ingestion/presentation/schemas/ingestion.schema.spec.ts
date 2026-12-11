import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import {
  IngestFixturesFormModel,
  IngestMatchResultFormModel,
  JobLookupFormModel,
} from '@ingestion/domain/ingestion-model';
import { ingestFixturesSchema, ingestMatchResultSchema, jobLookupSchema } from './ingestion.schema';

describe('ingestion.schema', () => {
  const validUuid = 'a7d846ec-314c-480f-9101-9b270efc89b1';

  it('should validate ingestFixturesSchema seasonId UUID and source', () => {
    const model = signal<IngestFixturesFormModel>({
      seasonId: '',
      source: 'mock',
    });

    const f = TestBed.runInInjectionContext(() => form(model, ingestFixturesSchema));
    expect(f().valid()).toBe(false);
    expect(f.seasonId().valid()).toBe(false);

    model.set({ seasonId: 'invalid-uuid', source: 'mock' });
    expect(f.seasonId().valid()).toBe(false);

    model.set({ seasonId: validUuid, source: 'sports_data_api' });
    expect(f().valid()).toBe(true);
  });

  it('should validate ingestMatchResultSchema matchId UUID and source', () => {
    const model = signal<IngestMatchResultFormModel>({
      matchId: 'not-uuid',
      source: 'mock',
    });

    const f = TestBed.runInInjectionContext(() => form(model, ingestMatchResultSchema));
    expect(f.matchId().valid()).toBe(false);

    model.set({
      matchId: '80211a0a-b3f6-4ed7-abb3-60cf5e184e61',
      source: 'manual',
    });
    expect(f().valid()).toBe(true);
  });

  it('should validate jobLookupSchema jobId required and UUID format', () => {
    const model = signal<JobLookupFormModel>({
      jobId: '',
    });

    const f = TestBed.runInInjectionContext(() => form(model, jobLookupSchema));
    expect(f.jobId().valid()).toBe(false);

    model.set({ jobId: 'abc' });
    expect(f.jobId().valid()).toBe(false);

    model.set({ jobId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa' });
    expect(f().valid()).toBe(true);
  });
});
