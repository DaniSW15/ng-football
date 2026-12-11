import { extractApiErrorDetail, formatHttpStatusMessage } from './api-error.utils';

describe('api-error.utils', () => {
  it('should extract string detail, validation msg list, and RFC 9457 title', () => {
    expect(extractApiErrorDetail({ detail: 'Match not found' })).toBe('Match not found');
    expect(
      extractApiErrorDetail({
        detail: [{ msg: 'Field required' }, { msg: 'Invalid UUID' }],
      }),
    ).toBe('Field required · Invalid UUID');
    expect(extractApiErrorDetail({ title: 'Too Many Requests' })).toBe('Too Many Requests');
    expect(extractApiErrorDetail('{"detail":"Player not found"}')).toBe('Player not found');
    expect(extractApiErrorDetail(null)).toBeNull();
  });

  it('should format HTTP statuses consistently with optional detail override', () => {
    expect(formatHttpStatusMessage(429, 'Quota exceeded')).toBe('Quota exceeded');
    expect(formatHttpStatusMessage(403, null)).toBe('No tienes permiso para realizar esta acción.');
    expect(formatHttpStatusMessage(0, null)).toContain('No se pudo conectar con el servidor');
  });
});
