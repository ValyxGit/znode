/** Conversions between the value (HTML with `{{name}}` variables) and what the editor loads. */

type Named = { value: string; label: string };

const VARIABLE = /\{\{\s*([A-Za-z0-9_.-]+)\s*\}\}/g;

export function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Plain text from JSON (no editor tags) becomes paragraphs: a blank line splits them, a single newline is a line break. */
export function textToHtml(text: string): string {
  if (text.trim() === '') return '';
  if (/<\/?(p|br|strong|b|em|i|u|ul|ol|li|a)\b[^>]*>/i.test(text)) return text;
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, '<br>')}</p>`)
    .join('');
}

/** The value as the editor loads it: known `{{name}}` variables become chip nodes, unknown ones stay as text. */
export function toEditorHtml(value: string, variables: readonly Named[] = []): string {
  const html = textToHtml(value);
  if (variables.length === 0) return html;
  return html.replace(VARIABLE, (match, name: string) => {
    const variable = variables.find((item) => item.value === name);
    return variable
      ? `<span data-type="variable" data-id="${name}" data-label="${escapeHtml(variable.label)}"></span>`
      : match;
  });
}

/** The editor's HTML as the value: chip nodes go back to `{{name}}`. */
export function fromEditorHtml(html: string): string {
  return html.replace(
    /<span([^>]*)data-type="variable"([^>]*)>[^<]*<\/span>/g,
    (match, before: string, after: string) => {
      const name = /data-id="([^"]+)"/.exec(before + after)?.[1];
      return name ? `{{${name}}}` : match;
    },
  );
}

/** True when the HTML has no text and no variable. */
export function isBlankHtml(html: string): boolean {
  return (
    html
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .trim() === ''
  );
}

/** Replace `{{name}}` with the recipient's values (escaped); names without a value stay as they are. */
export function resolveVariables(text: string, values: Readonly<Record<string, string>>, html = true): string {
  return text.replace(VARIABLE, (match, name: string) => {
    const resolved = values[name];
    if (resolved === undefined) return match;
    return html ? escapeHtml(resolved) : resolved;
  });
}
