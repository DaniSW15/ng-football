import { formatCalendarDate, isValidCalendarDate } from './roster-date.utils';

describe('roster-date.utils', () => {
  it('validates leap years and calendar dates', () => {
    expect(isValidCalendarDate('2025-08-01')).toBe(true);
    expect(isValidCalendarDate('2024-02-29')).toBe(true);
    expect(isValidCalendarDate('2025-02-29')).toBe(false);
    expect(isValidCalendarDate('2025-13-01')).toBe(false);
  });

  it('formats calendar dates without UTC drift', () => {
    expect(formatCalendarDate('2025-08-01')).toBe('01 ago 2025');
    expect(formatCalendarDate('2026-06-30')).toBe('30 jun 2026');
  });
});
