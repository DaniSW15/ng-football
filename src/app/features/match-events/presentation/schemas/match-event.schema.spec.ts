import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { RecordMatchEventFormModel } from '@match-events/domain/match-event-model';
import {
  parseEventDetailJson,
  recordMatchEventSchema,
} from './match-event.schema';

describe('recordMatchEventSchema', () => {
  function createEventForm(
    initial: Partial<RecordMatchEventFormModel> = {}
  ) {
    const model = signal<RecordMatchEventFormModel>({
      eventType: 'goal',
      minute: '67',
      extraMinute: '0',
      teamId: '',
      playerId: '',
      relatedPlayerId: '',
      detailJson: '',
      ...initial,
    });
    return TestBed.runInInjectionContext(() =>
      form(model, recordMatchEventSchema)
    );
  }

  it('should accept valid minute, extraMinute and optional JSON detail', () => {
    const f = createEventForm({
      detailJson: '{"body_part":"right_foot","xg":0.42}',
    });
    expect(f().valid()).toBe(true);
    expect(parseEventDetailJson('{"xg": 0.42}')).toEqual({ xg: 0.42 });
    expect(parseEventDetailJson('   ')).toBeNull();
  });

  it('should reject minute out of 0..140 range', () => {
    const f = createEventForm({ minute: '141' });
    expect(f.minute().valid()).toBe(false);
  });

  it('should reject identical playerId and relatedPlayerId', () => {
    const f = createEventForm({
      playerId: 'player-1',
      relatedPlayerId: 'player-1',
    });
    expect(f.relatedPlayerId().valid()).toBe(false);
  });

  it('should reject malformed or non-object JSON detail', () => {
    const badJson = createEventForm({ detailJson: '{invalid' });
    expect(badJson.detailJson().valid()).toBe(false);

    const arrayJson = createEventForm({ detailJson: '[1, 2]' });
    expect(arrayJson.detailJson().valid()).toBe(false);
  });
});
