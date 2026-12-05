import {
  maxLength,
  minLength,
  required,
  schema,
  SchemaPath,
  validate,
} from '@angular/forms/signals';
import {
  CreatePlayerPayload,
  Player,
  PlayerFormModel,
  UpdatePlayerPayload,
} from '@players/domain/player-model';
import { validateBirthDateRange } from '@players/domain/player-date.utils';

const ISO_COUNTRY_PATTERN = /^[A-Za-z]{2}$/;
const INTEGER_PATTERN = /^\d+$/;

function applyRequiredNameRules(path: SchemaPath<string>, label: string): void {
  required(path, { message: `El ${label} es obligatorio` });
  minLength(path, 1, { message: 'Mínimo 1 caracter' });
  maxLength(path, 60, { message: 'Máximo 60 caracteres' });
  validate(path, ({ value }) => {
    const raw = value();
    if (raw.length > 0 && raw.trim().length === 0) {
      return {
        kind: 'blank',
        message: `El ${label} no puede contener solo espacios`,
      };
    }
    return undefined;
  });
}

/**
 * Esquema Signal Forms para creación y edición de jugadores.
 */
export const playerSchema = schema<PlayerFormModel>((player) => {
  applyRequiredNameRules(player.firstName, 'nombre');
  applyRequiredNameRules(player.lastName, 'apellido');

  required(player.primaryPosition, {
    message: 'Selecciona la posición principal',
  });

  maxLength(player.knownName, 60, {
    message: 'El apodo o nombre deportivo no puede exceder 60 caracteres',
  });

  validate(player.birthDate, ({ value }) => {
    const val = value().trim();
    if (!val) {
      return undefined;
    }
    const status = validateBirthDateRange(val);
    if (status === 'invalidDate') {
      return {
        kind: 'invalidDate',
        message: 'Ingresa una fecha válida (YYYY-MM-DD)',
      };
    }
    if (status === 'futureDate') {
      return {
        kind: 'futureDate',
        message: 'La fecha de nacimiento no puede ser futura',
      };
    }
    if (status === 'maxAgeExceeded') {
      return {
        kind: 'maxAgeExceeded',
        message: 'La edad no puede superar los 100 años',
      };
    }
    return undefined;
  });

  validate(player.nationalityCode, ({ value }) => {
    const val = value().trim();
    if (!val) {
      return undefined;
    }
    if (!ISO_COUNTRY_PATTERN.test(val)) {
      return {
        kind: 'countryCode',
        message: 'Usa un código ISO de 2 letras (ej. BR, ES, AR)',
      };
    }
    return undefined;
  });

  validate(player.heightCm, ({ value }) => {
    const val = value().trim();
    if (!val) {
      return undefined;
    }
    if (!INTEGER_PATTERN.test(val)) {
      return {
        kind: 'integer',
        message: 'Ingresa la estatura en centímetros como número entero',
      };
    }
    const cm = Number(val);
    if (cm < 120 || cm > 230) {
      return {
        kind: 'range',
        message: 'La estatura debe estar entre 120 y 230 cm',
      };
    }
    return undefined;
  });
});

export function toCreatePlayerPayload(
  model: PlayerFormModel
): CreatePlayerPayload {
  const known = model.knownName.trim();
  const birth = model.birthDate.trim();
  const country = model.nationalityCode.trim().toUpperCase();
  const height = model.heightCm.trim();

  return {
    firstName: model.firstName.trim(),
    lastName: model.lastName.trim(),
    primaryPosition: model.primaryPosition,
    knownName: known.length > 0 ? known : null,
    birthDate: birth.length > 0 ? birth : null,
    nationalityCode: country.length > 0 ? country : null,
    preferredFoot: model.preferredFoot || null,
    heightCm: height.length > 0 ? Number(height) : null,
  };
}

export function toUpdatePlayerPayload(
  model: PlayerFormModel,
  original: Player
): UpdatePlayerPayload {
  const firstName = model.firstName.trim();
  const lastName = model.lastName.trim();
  const known = model.knownName.trim();
  const birth = model.birthDate.trim();
  const country = model.nationalityCode.trim().toUpperCase();
  const heightText = model.heightCm.trim();
  const height = heightText.length > 0 ? Number(heightText) : null;
  const foot = model.preferredFoot || null;

  return {
    ...(firstName !== original.firstName ? { firstName } : {}),
    ...(lastName !== original.lastName ? { lastName } : {}),
    ...(model.primaryPosition !== original.primaryPosition
      ? { primaryPosition: model.primaryPosition }
      : {}),
    ...(known.length > 0 && known !== original.knownName
      ? { knownName: known }
      : {}),
    ...(birth.length > 0 && birth !== original.birthDate
      ? { birthDate: birth }
      : {}),
    ...(country.length > 0 && country !== original.nationalityCode
      ? { nationalityCode: country }
      : {}),
    ...(foot !== null && foot !== original.preferredFoot
      ? { preferredFoot: foot }
      : {}),
    ...(height !== null && height !== original.heightCm
      ? { heightCm: height }
      : {}),
  };
}
