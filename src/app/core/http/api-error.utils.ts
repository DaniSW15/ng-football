/** Extrae detalle legible desde errores JSON de FastAPI / RFC 9457 (objeto o string JSON) */
export function extractApiErrorDetail(body: unknown): string | null {
  let parsedBody: unknown = body;
  if (typeof body === 'string') {
    const trimmed = body.trim();
    if (!trimmed) {
      return null;
    }
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      try {
        parsedBody = JSON.parse(trimmed);
      } catch {
        return trimmed;
      }
    } else {
      return trimmed;
    }
  }

  if (!parsedBody || typeof parsedBody !== 'object') {
    return null;
  }

  const record = parsedBody as {
    detail?: unknown;
    title?: unknown;
    message?: unknown;
  };

  if (typeof record.detail === 'string' && record.detail.trim().length > 0) {
    return record.detail;
  }

  if (Array.isArray(record.detail)) {
    const messages = record.detail
      .map((item) =>
        typeof (item as { msg?: unknown })?.msg === 'string' ? (item as { msg: string }).msg : null,
      )
      .filter((msg): msg is string => msg !== null);
    if (messages.length > 0) {
      return messages.join(' · ');
    }
  }

  if (typeof record.title === 'string' && record.title.trim().length > 0) {
    return record.title;
  }

  if (typeof record.message === 'string' && record.message.trim().length > 0) {
    return record.message;
  }

  return null;
}

/** Traduce un código HTTP + detalle opcional a un mensaje consistente en español */
export function formatHttpStatusMessage(
  status: number,
  apiDetail: string | null,
  fallbackDetail?: string,
): string {
  if (status === 0) {
    return 'No se pudo conectar con el servidor. Verifica tu conexión.';
  }
  if (status === 401) {
    return apiDetail ?? 'Credenciales inválidas o sesión expirada.';
  }
  if (status === 403) {
    return apiDetail ?? 'No tienes permiso para realizar esta acción.';
  }
  if (status === 404) {
    return apiDetail ?? 'Recurso no encontrado.';
  }
  if (status === 409) {
    return apiDetail ?? 'Conflicto: el recurso ya existe.';
  }
  if (status === 422) {
    return apiDetail ?? 'Datos de entrada inválidos.';
  }
  if (status === 429) {
    return (
      apiDetail ?? 'Has superado el límite de solicitudes o cuota disponible. Espera un momento.'
    );
  }
  if (status >= 500) {
    return apiDetail ?? 'Error interno del servidor. Intenta más tarde.';
  }
  return apiDetail ?? fallbackDetail ?? `Error inesperado (${status}).`;
}
