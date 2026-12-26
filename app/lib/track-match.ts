// Qualifiers that do not change which recording a title refers to.
// Anything else (live, remix, sped up, acoustic, ...) is kept and must match.
const NEUTRAL_QUALIFIER =
  /^\s*(?:(?:feat|ft|featuring|prod)\b.*|(?:\d{4}\s+)?(?:digital(?:ly)?\s+)?remaster(?:ed)?(?:\s+version)?(?:\s+\d{4})?|explicit|clean|album version|original mix|bonus track)\s*$/i;

function normalizeText(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/['’‘`]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeTitle(value: string): string {
  const cleaned = value
    .replace(/\s(?:feat|ft|featuring)\b\.?\s.+?(?=\s[-–—]\s|[([]|$)/i, ' ')
    .replace(/[([]([^()[\]]*)[)\]]/g, (_, inner: string) =>
      NEUTRAL_QUALIFIER.test(inner) ? ' ' : ` ${inner} `
    )
    .replace(/\s[-–—]\s+([^-–—]+)$/, (suffix: string, inner: string) =>
      NEUTRAL_QUALIFIER.test(inner) ? '' : suffix
    );

  return normalizeText(cleaned);
}

export function normalizeArtist(value: string): string {
  return normalizeText(value).replace(/^the /, '');
}

function artistNames(value: string): string[] {
  const parts = value.split(/\s*[,;&]\s*|\s+(?:x|×|feat\.?|ft\.?|featuring)\s+/i);
  return [value, ...parts].map(normalizeArtist).filter(Boolean);
}

export function titlesMatch(expected: string, candidate: string): boolean {
  const normalized = normalizeTitle(expected);
  return normalized !== '' && normalized === normalizeTitle(candidate);
}

export function artistsMatch(expected: string[], candidate: string): boolean {
  const candidates = new Set(artistNames(candidate));
  return [...expected, expected.join(' ')]
    .flatMap(artistNames)
    .some((name) => candidates.has(name));
}
