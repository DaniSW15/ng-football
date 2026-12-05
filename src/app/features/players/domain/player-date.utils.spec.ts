import {
  formatCalendarDate,
  isValidCalendarDate,
  validateBirthDateRange,
} from './player-date.utils';

describe('player-date.utils', () => {
  it('validates leap years and calendar bounds', () => {
    expect(isValidCalendarDate('2000-07-12')).toBe(true);
    expect(isValidCalendarDate('2000-02-29')).toBe(true);
    expect(isValidCalendarDate('2001-02-29')).toBe(false);
    expect(isValidCalendarDate('2000-13-01')).toBe(false);
  });

  it('validates birth date against future and 100-year limits', () => {
    const refDate = new Date(2026, 11, 5);
    expect(validateBirthDateRange('2000-07-12', refDate)).toBeNull();
    expect(validateBirthDateRange('2026-12-06', refDate)).toBe('futureDate');
    expect(validateBirthDateRange('1920-01-01', refDate)).toBe(
      'maxAgeExceeded'
    );
  });

  it('formats birth date without UTC timezone shift', () => {
    expect(formatCalendarDate('2000-07-12')).toBe('12 jul 2000');
  });
});
