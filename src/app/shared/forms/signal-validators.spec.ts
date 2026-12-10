import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, schema } from '@angular/forms/signals';
import {
  applyIntegerRangeRule,
  applyPlainJsonObjectRule,
  applyUuidRule,
  parsePlainJsonObject,
} from './signal-validators';

describe('signal-validators', () => {
  it('applyIntegerRangeRule should validate integers and min/max bounds', () => {
    const model = signal({ count: '' });
    const s = schema<{ count: string }>((m) => {
      applyIntegerRangeRule(m.count, {
        min: 1,
        max: 99,
        integerMessage: 'Solo enteros',
        rangeMessage: 'Entre 1 y 99',
      });
    });
    const f = TestBed.runInInjectionContext(() => form(model, s));

    expect(f.count().valid()).toBe(true);

    model.set({ count: 'abc' });
    expect(f.count().errors()[0]?.message).toBe('Solo enteros');

    model.set({ count: '100' });
    expect(f.count().errors()[0]?.message).toBe('Entre 1 y 99');

    model.set({ count: '7' });
    expect(f.count().valid()).toBe(true);
  });

  it('applyUuidRule should reject malformed UUIDs and accept valid ones', () => {
    const model = signal({ id: 'invalid-id' });
    const s = schema<{ id: string }>((m) => applyUuidRule(m.id));
    const f = TestBed.runInInjectionContext(() => form(model, s));

    expect(f.id().valid()).toBe(false);
    model.set({ id: 'f31d4285-d135-42bd-a285-5b0c670e614d' });
    expect(f.id().valid()).toBe(true);
  });

  it('parsePlainJsonObject and applyPlainJsonObjectRule should accept plain objects only', () => {
    expect(parsePlainJsonObject('')).toBeNull();
    expect(parsePlainJsonObject('{"a": 1}')).toEqual({ a: 1 });
    expect(() => parsePlainJsonObject('[1,2]')).toThrow();

    const model = signal({ json: '[1]' });
    const s = schema<{ json: string }>((m) => applyPlainJsonObjectRule(m.json));
    const f = TestBed.runInInjectionContext(() => form(model, s));
    expect(f.json().valid()).toBe(false);

    model.set({ json: '{"ok":true}' });
    expect(f.json().valid()).toBe(true);
  });
});
