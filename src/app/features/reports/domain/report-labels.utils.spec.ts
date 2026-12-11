import {
  buildReportFilename,
  sanitizeHtmlDocumentForIframe,
  tryParseReportJson,
} from './report-labels.utils';

describe('report-labels.utils', () => {
  it('should build clean filenames per subject type and format', () => {
    expect(buildReportFilename('player', '44444444-4444-4444-4444-444444444444', 'markdown')).toBe(
      'dossier-player-44444444.md',
    );
    expect(buildReportFilename('match', '80211a0a-b3f6-4ed7-abb3-60cf5e184e61', 'html')).toBe(
      'dossier-match-80211a0a.html',
    );
    expect(
      buildReportFilename('agent_session', 'fff5aff5-14de-4c0f-9110-683fcb8d8a23', 'json'),
    ).toBe('dossier-agent_session-fff5aff5.json');
  });

  it('should safely parse JSON object payloads and return null on invalid/non-object JSON', () => {
    expect(tryParseReportJson('{"player":{"name":"Pedri"}}')).toEqual({
      player: { name: 'Pedri' },
    });
    expect(tryParseReportJson('[1, 2, 3]')).toBeNull();
    expect(tryParseReportJson('not json')).toBeNull();
  });

  it('should strip script tags, inline handlers, and javascript URIs while keeping dark styles', () => {
    const dirtyHtml = `<!DOCTYPE html>
      <html>
        <head>
          <style>body { background: #0f172a; color: #f8fafc; }</style>
          <script>alert('xss')</script>
        </head>
        <body>
          <h1 onclick="stealCookies()">Dossier</h1>
          <a href="javascript:alert(1)">Bad link</a>
          <img src="x" onerror="alert(2)" />
        </body>
      </html>`;

    const clean = sanitizeHtmlDocumentForIframe(dirtyHtml);
    expect(clean).toContain('background: #0f172a');
    expect(clean).toContain('Content-Security-Policy');
    expect(clean).not.toContain('<script');
    expect(clean).not.toContain('onclick');
    expect(clean).not.toContain('onerror');
    expect(clean).not.toContain('javascript:');
  });
});
