/**
 * What she types as her username (her link getnelsy.com/<username>), cleaned as she types:
 * lower case; spaces removed (the iPhone keyboard adds one after a suggestion, which used to become
 * a trailing "-"); dots become "_" (Instagram handles like nails.by.sam) instead of silently vanishing;
 * only a-z, 0-9, "-" and "_" kept; no "-" or "_" at the start. Website and app signups use it.
 */
export function cleanUsername(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/\./g, '_')
    .replace(/[^a-z0-9_-]/g, '')
    .replace(/^[-_]+/, '');
}
