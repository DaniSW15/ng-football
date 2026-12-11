import { ReportFormat, ReportSubjectType } from './report-model';

const FORMAT_LABELS: Record<ReportFormat, string> = {
  markdown: 'Markdown (.md)',
  html: 'HTML Dashboard (Oscuro)',
  json: 'JSON Estructurado (.json)',
};

const FORMAT_MIME_TYPES: Record<ReportFormat, string> = {
  markdown: 'text/markdown;charset=utf-8',
  html: 'text/html;charset=utf-8',
  json: 'application/json;charset=utf-8',
};

const FORMAT_EXTENSIONS: Record<ReportFormat, string> = {
  markdown: 'md',
  html: 'html',
  json: 'json',
};

const SUBJECT_LABELS: Record<ReportSubjectType, string> = {
  player: 'Dossier de Jugador',
  match: 'Acta Técnica de Partido',
  agent_session: 'Informe Ejecutivo de Sesión IA',
};

const DANGEROUS_HTML_TAGS = 'script, object, embed, applet, iframe, frame, base';

export function getReportFormatLabel(format: ReportFormat): string {
  return FORMAT_LABELS[format] ?? format;
}

export function getReportFormatMimeType(format: ReportFormat): string {
  return FORMAT_MIME_TYPES[format] ?? 'text/plain;charset=utf-8';
}

export function getReportFormatExtension(format: ReportFormat): string {
  return FORMAT_EXTENSIONS[format] ?? 'txt';
}

export function getReportSubjectLabel(subjectType: ReportSubjectType): string {
  return SUBJECT_LABELS[subjectType] ?? subjectType;
}

export function buildReportFilename(
  subjectType: ReportSubjectType,
  targetId: string,
  format: ReportFormat,
): string {
  const shortId = targetId.trim().slice(0, 8) || 'report';
  const ext = getReportFormatExtension(format);
  return `dossier-${subjectType}-${shortId}.${ext}`;
}

export function tryParseReportJson(raw: string): Record<string, unknown> | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Purifica documentos HTML completos usando DOMParser (sin ejecutar scripts),
 * eliminando nodos ejecutables, atributos on*, URIs javascript:/data:text/html
 * e inyectando una política CSP estricta antes de renderizar en un <iframe sandbox="">.
 */
export function sanitizeHtmlDocumentForIframe(rawHtml: string): string {
  if (!rawHtml.trim() || typeof DOMParser === 'undefined') {
    return rawHtml;
  }

  const doc = new DOMParser().parseFromString(rawHtml, 'text/html');
  for (const el of Array.from(doc.querySelectorAll(DANGEROUS_HTML_TAGS))) {
    el.remove();
  }

  for (const meta of Array.from(doc.querySelectorAll('meta[http-equiv]'))) {
    const equiv = meta.getAttribute('http-equiv')?.toLowerCase();
    if (equiv === 'refresh' || equiv === 'content-security-policy') {
      meta.remove();
    }
  }

  for (const el of Array.from(doc.querySelectorAll('*'))) {
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      const val = attr.value.trim().toLowerCase();
      if (name.startsWith('on')) {
        el.removeAttribute(attr.name);
        continue;
      }
      if (
        (name === 'href' || name === 'src' || name === 'action' || name === 'formaction') &&
        (val.startsWith('javascript:') ||
          val.startsWith('vbscript:') ||
          val.startsWith('data:text/html'))
      ) {
        el.removeAttribute(attr.name);
      }
    }
  }

  const cspMeta = doc.createElement('meta');
  cspMeta.setAttribute('http-equiv', 'Content-Security-Policy');
  cspMeta.setAttribute(
    'content',
    "default-src 'none'; style-src 'unsafe-inline'; img-src https: data:;",
  );
  doc.head.prepend(cspMeta);

  return `<!DOCTYPE html>\n${doc.documentElement.outerHTML}`;
}
