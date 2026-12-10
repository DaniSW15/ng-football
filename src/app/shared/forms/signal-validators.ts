import { SchemaPath, validate } from '@angular/forms/signals';

export const INTEGER_PATTERN = /^\d+$/;
export const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface IntegerRangeRuleOptions {
  readonly min?: number;
  readonly max?: number;
  readonly kind?: string;
  readonly integerMessage?: string;
  readonly rangeMessage?: string;
}

/**
 * Valida un entero opcional dentro de límites [min, max] sobre un campo string.
 * Para campos obligatorios, combinar con `required(path, ...)`.
 */
export function applyIntegerRangeRule(
  path: SchemaPath<string>,
  options: IntegerRangeRuleOptions,
): void {
  validate(path, ({ value }) => {
    const raw = value().trim();
    if (!raw) {
      return undefined;
    }
    if (!INTEGER_PATTERN.test(raw)) {
      return {
        kind: options.kind ?? 'integer',
        message: options.integerMessage ?? 'Introduce un número entero válido',
      };
    }
    const parsed = Number(raw);
    if (
      (options.min !== undefined && parsed < options.min) ||
      (options.max !== undefined && parsed > options.max)
    ) {
      return {
        kind: options.kind ?? 'range',
        message: options.rangeMessage ?? 'El valor numérico está fuera de rango',
      };
    }
    return undefined;
  });
}

/**
 * Valida formato UUID v4/estándar cuando el campo contiene valor.
 */
export function applyUuidRule(
  path: SchemaPath<string>,
  message = 'Introduce un UUID válido',
): void {
  validate(path, ({ value }) => {
    const raw = value().trim();
    if (raw && !UUID_PATTERN.test(raw)) {
      return { kind: 'invalidUuid', message };
    }
    return undefined;
  });
}

/**
 * Parsea un JSON opcional asegurando un objeto plano (no array ni primitivo).
 * Retorna `null` cuando el texto está vacío.
 */
export function parsePlainJsonObject(
  raw: string,
  errorMessage = 'Introduce un objeto JSON válido (ej. {"clave": "valor"})',
): Record<string, unknown> | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  const parsed: unknown = JSON.parse(trimmed);
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error(errorMessage);
  }
  return parsed as Record<string, unknown>;
}

/**
 * Valida un campo de texto JSON opcional exigiendo un objeto plano.
 */
export function applyPlainJsonObjectRule(
  path: SchemaPath<string>,
  errorMessage = 'Introduce un objeto JSON válido (ej. {"clave": "valor"})',
): void {
  validate(path, ({ value }) => {
    const raw = value().trim();
    if (!raw) {
      return undefined;
    }
    try {
      parsePlainJsonObject(raw, errorMessage);
      return undefined;
    } catch (err) {
      return {
        kind: 'invalidJsonObject',
        message: err instanceof Error ? err.message : errorMessage,
      };
    }
  });
}
