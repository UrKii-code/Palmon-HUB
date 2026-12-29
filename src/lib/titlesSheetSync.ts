import { SeasonFilter, TitleEntry } from '../types/companion';
import { isSafeHttpsUrl } from './googleSheetsClient';
import { CONNECTED_PALMANAC_SPREADSHEET_ID, parseCsvRows } from './palmanacSheetSync';

export const CONNECTED_TITLES_GID = '472077608';
export const CONNECTED_TITLES_SHEET_URL = `https://docs.google.com/spreadsheets/d/${CONNECTED_PALMANAC_SPREADSHEET_ID}/edit?gid=${CONNECTED_TITLES_GID}#gid=${CONNECTED_TITLES_GID}`;

export const CONNECTED_TRAITS_GID = '1050749841';
export const CONNECTED_TRAITS_SHEET_URL = `https://docs.google.com/spreadsheets/d/${CONNECTED_PALMANAC_SPREADSHEET_ID}/edit?gid=${CONNECTED_TRAITS_GID}#gid=${CONNECTED_TRAITS_GID}`;

function slugTitleId(name: string): string {
  return (
    'title-' +
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
  );
}

const SMALL_WORDS = new Set(['of', 'the', 'to', 'in', 'and', 'for', 'a', 'an', 'on', 'at']);

function formatTitleDisplayName(raw: string): string {
  const words = raw.trim().split(/\s+/).filter(Boolean);
  return words
    .map((word, idx) => {
      const lower = word.toLowerCase();
      if (lower === 'svs') return 'SvS';
      if (idx > 0 && SMALL_WORDS.has(lower)) return lower;
      return word
        .split('-')
        .map((part) => (part ? part.charAt(0).toUpperCase() + part.slice(1).toLowerCase() : part))
        .join('-');
    })
    .join(' ');
}

function sentenceCase(raw: string): string {
  const clean = raw.trim();
  if (!clean) return '';
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

function formatValidity(raw: string): string {
  const clean = raw.trim();
  if (!clean || /^n\/a$/i.test(clean)) return 'Verify in-game';
  if (clean.toLowerCase() === 'term') return 'Term (While Held)';
  if (clean.toLowerCase() === 'permanent') return 'Permanent';
  return clean.replace(/\bpermanent\b/gi, 'Permanent');
}

function formatEffectText(raw: string): string {
  const clean = raw.trim();
  if (!clean || /^n\/a$/i.test(clean)) return 'No stat effect listed';
  return clean
    .replace(/\bpalmon\b/gi, 'Palmon')
    .replace(/\barmigo\b/gi, 'Armigo')
    .replace(/\bhp\b/gi, 'HP')
    .replace(/^./, (ch) => ch.toUpperCase());
}

function normalizeTitleCategory(raw: string): TitleEntry['category'] {
  const clean = raw.trim().toLowerCase().replace(/\s+/g, ' ');
  if (clean.includes('svs winner')) return 'Realm Title (SvS Winner)';
  if (clean.includes('realm')) return 'Realm Title';
  if (clean.includes('desert')) return 'Desert Title';
  if (clean.includes('explorer')) return 'Explorer Title';
  if (clean.includes('season')) return 'Seasonal Title';
  if (clean.includes('guild') || clean.includes('war')) return 'Guild / War Title';
  return 'Event Title';
}

function detectSeasonFromText(text: string): SeasonFilter {
  const match = text.match(/\b(S[1-3])\b/i);
  if (!match) return 'All';
  const upper = match[1].toUpperCase();
  if (upper === 'S1' || upper === 'S2' || upper === 'S3') return upper;
  return 'All';
}

function findTitlesHeaderMap(headers: string[]) {
  const normalized = headers.map((h) => h.trim().toLowerCase().replace(/\s+/g, ' '));
  return {
    category: normalized.findIndex((h) => h === 'categories' || h === 'category'),
    title: normalized.findIndex((h) => h === 'title' || h === 'name'),
    imageUrl: normalized.findIndex((h) => h === 'title_image_url' || h === 'image_url'),
    description: normalized.findIndex((h) => h === 'description'),
    effect: normalized.findIndex((h) => h === 'effect' || h === 'effects' || h === 'benefits'),
    validity: normalized.findIndex((h) => h === 'validity' || h === 'duration'),
  };
}

export function isTitlesFormatRows(rows: string[][]): boolean {
  if (rows.length < 2) return false;
  const cols = findTitlesHeaderMap(rows[0]);
  return cols.category >= 0 && cols.title >= 0 && (cols.description >= 0 || cols.effect >= 0);
}

export function parseTitlesFromSheetRows(rows: string[][]): TitleEntry[] {
  if (!isTitlesFormatRows(rows)) {
    return [];
  }

  const cols = findTitlesHeaderMap(rows[0]);
  const parsed: TitleEntry[] = [];
  const seenIds = new Set<string>();

  rows.slice(1).forEach((row) => {
    const rawName = (row[cols.title] || '').trim();
    if (!rawName || /^n\/a$/i.test(rawName)) return;

    const name = formatTitleDisplayName(rawName);
    const id = slugTitleId(name);
    if (seenIds.has(id)) return;
    seenIds.add(id);

    const category = normalizeTitleCategory(row[cols.category] || '');
    const rawImage = cols.imageUrl >= 0 ? (row[cols.imageUrl] || '').trim() : '';
    const imageUrl = rawImage && !/^n\/a$/i.test(rawImage) && isSafeHttpsUrl(rawImage)
      ? rawImage
      : undefined;
    const rawDesc = cols.description >= 0 ? (row[cols.description] || '').trim() : '';
    const description = rawDesc ? sentenceCase(rawDesc) : `${category} synced from Google Sheet.`;
    const rawEffect = cols.effect >= 0 ? (row[cols.effect] || '').trim() : '';
    const benefits = formatEffectText(rawEffect);
    const rawValidity = cols.validity >= 0 ? (row[cols.validity] || '').trim() : '';
    const duration = formatValidity(rawValidity);
    const isDebuff = benefits.includes('-') || benefits.toLowerCase().startsWith('cannot ');
    const season = detectSeasonFromText(`${rawName} ${rawDesc}`);

    let tips = 'Verify exact activation rules and duration in-game.';
    if (category === 'Realm Title' || category === 'Realm Title (SvS Winner)') {
      tips = isDebuff
        ? 'Penalty designation — avoid actions that trigger assignment or request removal from the temple holder.'
        : 'Equip or receive before starting major upgrades, research, or marches so timers snapshot the buff.';
    } else if (category === 'Desert Title') {
      tips = isDebuff
        ? 'Pyramid Onslaught penalty title — check term expiration and defense timing.'
        : 'Pyramid Onslaught appointment title — coordinate timing with alliance leaders during active term.';
    }

    parsed.push({
      id,
      name,
      imageUrl,
      category,
      season,
      source: 'Connected Titles Google Sheet',
      description,
      requirements: rawDesc ? sentenceCase(rawDesc) : 'Check in-game title menu.',
      benefits,
      duration,
      howToObtain: rawDesc ? sentenceCase(rawDesc) : 'Check in-game title menu.',
      tips,
      verificationStatus: 'Verified Community',
    });
  });

  return parsed;
}

export async function fetchPublicTitlesSheetRows(): Promise<string[][]> {
  const csvUrl = `https://docs.google.com/spreadsheets/d/${CONNECTED_PALMANAC_SPREADSHEET_ID}/export?format=csv&gid=${CONNECTED_TITLES_GID}`;
  const res = await fetch(csvUrl, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Unable to fetch titles Google Sheet (${res.status})`);
  }
  const csvText = await res.text();
  return parseCsvRows(csvText);
}

export async function fetchPublicTraitsSheetRows(): Promise<string[][]> {
  const csvUrl = `https://docs.google.com/spreadsheets/d/${CONNECTED_PALMANAC_SPREADSHEET_ID}/export?format=csv&gid=${CONNECTED_TRAITS_GID}`;
  const res = await fetch(csvUrl, { cache: 'no-store' });
  if (!res.ok) {
    return [];
  }
  const csvText = await res.text();
  if (!csvText.trim()) return [];
  return parseCsvRows(csvText).filter((row) => row.some((cell) => cell.trim().length > 0));
}
