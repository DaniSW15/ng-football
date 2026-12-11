import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { ReportTargetFormModel } from '@reports/domain/report-model';
import { reportTargetSchema } from './report.schema';

describe('report.schema', () => {
  it('should require a valid UUID targetId and report format', () => {
    const model = signal<ReportTargetFormModel>({
      targetId: '',
      format: 'markdown',
    });

    const f = TestBed.runInInjectionContext(() => form(model, reportTargetSchema));
    expect(f().valid()).toBe(false);
    expect(f.targetId().valid()).toBe(false);

    model.set({ targetId: 'not-a-uuid', format: 'html' });
    expect(f.targetId().valid()).toBe(false);

    model.set({
      targetId: '44444444-4444-4444-4444-444444444444',
      format: 'json',
    });
    expect(f().valid()).toBe(true);
  });
});
