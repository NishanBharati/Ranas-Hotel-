/**
 * Validates user- or admin-supplied external URLs before rendering them
 * inside `<a href>` or `<iframe src>` elements.
 * Only allows explicit `https:` or `http:` URLs; blocks `javascript:`, `data:`, and malformed values.
 */
export function toSafeExternalUrl(raw?: string | null): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
    return '';
  } catch {
    return '';
  }
}
