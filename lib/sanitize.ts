/**
 * Lightweight dependency-free HTML sanitizer.
 * Strips <script>, <style>, event handlers (on*), and javascript: URIs
 * while preserving common formatting tags used in blog/email content.
 */

const ALLOWED_TAGS = new Set([
  'p', 'br', 'hr', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'ul', 'ol', 'li', 'blockquote', 'pre', 'code',
  'a', 'img', 'strong', 'em', 'b', 'i', 'u', 's', 'mark', 'small', 'sub', 'sup',
  'table', 'thead', 'tbody', 'tr', 'th', 'td',
  'div', 'span', 'figure', 'figcaption', 'details', 'summary',
  'iframe',
]);

const ALLOWED_ATTRS: Record<string, Set<string>> = {
  '*': new Set(['class', 'id', 'style']),
  a: new Set(['href', 'title', 'target', 'rel']),
  img: new Set(['src', 'alt', 'title', 'width', 'height', 'loading']),
  td: new Set(['colspan', 'rowspan']),
  th: new Set(['colspan', 'rowspan']),
  iframe: new Set(['src', 'allow', 'allowfullscreen', 'frameborder', 'width', 'height']),
};

const DANGEROUS_ATTR_PATTERN = /^on/i;
const DANGEROUS_URI_PATTERN = /^\s*javascript:/i;
const DANGEROUS_URI_VBSCRIPT = /^\s*vbscript:/i;
const DANGEROUS_URI_DATA = /^\s*data:text\/html/i;

function escapeAttr(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function sanitizeAttributes(tagName: string, attrString: string): string {
  const attrRegex = /([a-zA-Z_:][a-zA-Z0-9_:.-]*)\s*(?:=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'`=<>]+)))?/g;
  let result = '';
  let match: RegExpExecArray | null;
  const allowedForTag = ALLOWED_ATTRS[tagName] || new Set<string>();
  const allowedGlobal = ALLOWED_ATTRS['*'];

  while ((match = attrRegex.exec(attrString)) !== null) {
    const attrName = match[1].toLowerCase();
    const attrValue = match[2] ?? match[3] ?? match[4] ?? '';

    // Skip event handlers (onclick, onload, etc.)
    if (DANGEROUS_ATTR_PATTERN.test(attrName)) continue;
    // Skip if not in allowlist for this tag or globally
    if (!allowedForTag.has(attrName) && !allowedGlobal.has(attrName)) continue;
    // Skip dangerous URIs on href/src
    if ((attrName === 'href' || attrName === 'src') &&
        (DANGEROUS_URI_PATTERN.test(attrValue) || DANGEROUS_URI_VBSCRIPT.test(attrValue) || DANGEROUS_URI_DATA.test(attrValue))) {
      continue;
    }

    result += ` ${attrName}="${escapeAttr(attrValue)}"`;
  }

  // Force safe rel on anchor tags
  if (tagName === 'a') {
    if (!/rel\s*=/.test(result)) {
      result += ' rel="noopener noreferrer"';
    } else {
      result = result.replace(/rel\s*=\s*"[^"]*"/, 'rel="noopener noreferrer"');
    }
    if (!/target\s*=/.test(result)) {
      result += ' target="_blank"';
    }
  }

  return result;
}

export function sanitizeHtml(dirty: string): string {
  if (!dirty) return '';

  // Remove HTML comments (may contain conditional comments / IE scripts)
  let html = dirty.replace(/<!--[\s\S]*?-->/gi, '');

  // Process tags: keep allowed ones with sanitized attrs, drop disallowed tags' content for script/style
  // First, neutralize script/style/noscript/template tags entirely (strip content)
  html = html.replace(/<(script|style|noscript|template|object|embed|applet|link|meta|base|form)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '');
  html = html.replace(/<(script|style|noscript|template|object|embed|applet|link|meta|base|form)\b[^>]*\/?>/gi, '');

  // Now process remaining tags
  html = html.replace(/<\/?([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)\/?>/g, (fullMatch, tagNameRaw: string, attrString: string) => {
    const tagName = tagNameRaw.toLowerCase();
    if (!ALLOWED_TAGS.has(tagName)) return '';
    const isClosing = fullMatch.startsWith('</');
    if (isClosing) return `</${tagName}>`;
    const sanitizedAttrs = sanitizeAttributes(tagName, attrString);
    const isSelfClosing = fullMatch.endsWith('/>') || ['br', 'hr', 'img'].includes(tagName);
    return `<${tagName}${sanitizedAttrs}${isSelfClosing ? ' />' : '>'}`;
  });

  return html;
}
