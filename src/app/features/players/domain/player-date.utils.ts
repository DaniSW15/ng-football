export const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const SHORT_MONTHS_ES = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
] as const;

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function daysInMonth(year: number, month: number): number {
  if (month === 2) {
    return isLeapYear(year) ? 29 : 28;
  }
  if (month === 4 || month === 6 || month === 9 || month === 11) {
    return 30;
  }
  return 31;
}

/**
 * Valida una fecha calendario ISO (YYYY-MM-DD) sin conversión a zona horaria.
 */
export function isValidCalendarDate(value: string): boolean {
  if (!ISO_DATE_PATTERN.test(value)) {
    return false;
  }

  const [yearStr, monthStr, dayStr] = value.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  if (month < 1 || month > 12 || day < 1) {
    return false;
  }

  return day <= daysInMonth(year, month);
}

/**
 * Obtiene la fecha calendario local de hoy en formato YYYY-MM-DD.
 */
export function todayLocalCalendarDate(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Valida reglas de fecha de nacimiento del backend:
 * no futura y edad máxima de 100 años respecto al año actual.
 */
export function validateBirthDateRange(
  value: string,
  now: Date = new Date(),
): 'invalidDate' | 'futureDate' | 'maxAgeExceeded' | null {
  if (!isValidCalendarDate(value)) {
    return 'invalidDate';
  }

  const todayIso = todayLocalCalendarDate(now);
  if (value > todayIso) {
    return 'futureDate';
  }

  const birthYear = Number(value.slice(0, 4));
  if (now.getFullYear() - birthYear > 100) {
    return 'maxAgeExceeded';
  }

  return null;
}

/**
 * Formatea una fecha calendario (YYYY-MM-DD) sin desfase UTC.
 */
export function formatCalendarDate(value: string): string {
  if (!isValidCalendarDate(value)) {
    return value;
  }

  const [yearStr, monthStr, dayStr] = value.split('-');
  const monthLabel = SHORT_MONTHS_ES[Number(monthStr) - 1] ?? monthStr;

  return `${dayStr} ${monthLabel} ${yearStr}`;
}
