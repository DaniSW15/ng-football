import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import {
  CreateScoutingReportFormModel,
  SearchScoutingFormModel,
} from '@scouting/domain/scouting-model';
import { createScoutingReportSchema, searchScoutingSchema } from './scouting.schema';

describe('scouting.schema', () => {
  it('should validate createScoutingReportSchema title, content, author, and matchId UUID', () => {
    const model = signal<CreateScoutingReportFormModel>({
      title: 'Scouting: Extremo izquierdo',
      content: 'Gran aceleración y 1v1 determinante en banda izquierda.',
      playerId: '',
      matchId: '',
      author: 'Chief Scout',
      summary: 'Perfil élite',
      tagsText: '1v1, winger',
    });

    const f = TestBed.runInInjectionContext(() => form(model, createScoutingReportSchema));
    expect(f().valid()).toBe(true);

    model.update((m) => ({
      ...m,
      title: 'ab',
      content: 'corto',
      matchId: 'not-a-uuid',
    }));
    expect(f.title().valid()).toBe(false);
    expect(f.content().valid()).toBe(false);
    expect(f.matchId().valid()).toBe(false);
  });

  it('should validate searchScoutingSchema query length and topK range 1..50', () => {
    const model = signal<SearchScoutingFormModel>({
      query: 'a',
      topK: '55',
      playerId: '',
    });

    const f = TestBed.runInInjectionContext(() => form(model, searchScoutingSchema));
    expect(f.query().valid()).toBe(false);
    expect(f.topK().valid()).toBe(false);

    model.set({ query: 'transiciones', topK: '10', playerId: '' });
    expect(f().valid()).toBe(true);
  });
});
