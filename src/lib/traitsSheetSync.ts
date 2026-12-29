import { PalmonTraitReference, TraitCategory } from '../types/companion';
import { CONNECTED_PALMANAC_SPREADSHEET_ID, parseCsvRows } from './palmanacSheetSync';
import { CONNECTED_TRAITS_GID } from './titlesSheetSync';

export type TraitRarity = 'S' | 'A' | 'B' | 'C';

const DEFAULT_RARITY_COLORS: Record<TraitRarity, string> = {
  S: '#ffd700',
  A: '#7f00ff',
  B: '#02d8e9',
  C: '#898989',
};

function slugifyTrait(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function formatTraitName(raw: string): string {
  return raw
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) =>
      word
        .split('-')
        .map((part) => (part ? part.charAt(0).toUpperCase() + part.slice(1).toLowerCase() : part))
        .join('-')
    )
    .join(' ');
}

function formatTraitEffect(raw: string): string {
  const clean = raw.trim().replace(/\s+/g, ' ').replace(/\s+%/g, '%');
  if (!clean) return 'No effect listed';
  const cased = clean
    .replace(/\bpalmon\b/gi, 'Palmon')
    .replace(/\bxp\b/gi, 'XP')
    .replace(/\bhp\b/gi, 'HP');
  return cased.charAt(0).toUpperCase() + cased.slice(1);
}

function normalizeTraitCategory(raw: string): TraitCategory {
  const clean = raw.trim().toLowerCase();
  if (clean.includes('work') || clean.includes('camp')) return 'Worker & Camp Traits';
  if (clean.includes('row')) return 'Row Passives';
  if (clean.includes('element') || clean.includes('synergy')) return 'Element & Synergy';
  return 'Combat Traits';
}

function parseTraitRarity(raw: string): { rarity: TraitRarity; rarityColor: string } {
  const clean = raw.trim();
  const letterMatch = clean.match(/^([sabc])\b/i);
  const rarity = (letterMatch ? letterMatch[1].toUpperCase() : 'B') as TraitRarity;
  const colorMatch = clean.match(/#([0-9a-f]{6}|[0-9a-f]{3})/i);
  const rarityColor = colorMatch ? `#${colorMatch[1].toLowerCase()}` : DEFAULT_RARITY_COLORS[rarity];
  return { rarity, rarityColor };
}

function findTraitsHeaderMap(headers: string[]) {
  const normalized = headers.map((h) => h.trim().toLowerCase().replace(/\s+/g, ' '));
  return {
    category: normalized.findIndex((h) => h === 'categories' || h === 'category'),
    name: normalized.findIndex((h) => h === 'traits' || h === 'trait' || h === 'name'),
    effect: normalized.findIndex((h) => h === 'effect' || h === 'effects'),
    rarity: normalized.findIndex((h) => h === 'rarity' || h === 'tier'),
    owned: normalized.findIndex((h) => h.includes('owned')),
    inherit: normalized.findIndex((h) => h.includes('inherit')),
  };
}

export function isTraitsFormatRows(rows: string[][]): boolean {
  if (rows.length < 2) return false;
  const cols = findTraitsHeaderMap(rows[0]);
  return cols.name >= 0 && cols.effect >= 0 && (cols.category >= 0 || cols.rarity >= 0);
}

export function parseTraitsFromSheetRows(rows: string[][]): PalmonTraitReference[] {
  if (!isTraitsFormatRows(rows)) {
    return [];
  }

  const cols = findTraitsHeaderMap(rows[0]);
  const parsed: PalmonTraitReference[] = [];
  const usedIds = new Map<string, number>();

  rows.slice(1).forEach((row) => {
    const rawName = cols.name >= 0 ? (row[cols.name] || '').trim() : '';
    if (!rawName || /^n\/a$/i.test(rawName)) return;

    const name = formatTraitName(rawName);
    const category = normalizeTraitCategory(cols.category >= 0 ? row[cols.category] || '' : '');
    const { rarity, rarityColor } = parseTraitRarity(cols.rarity >= 0 ? row[cols.rarity] || '' : '');
    const rawEffect = cols.effect >= 0 ? (row[cols.effect] || '').trim() : '';
    const effectDescription = formatTraitEffect(rawEffect);
    const rawOwned = cols.owned >= 0 ? (row[cols.owned] || '').trim() : '';
    const rawInherit = cols.inherit >= 0 ? (row[cols.inherit] || '').trim() : '';
    const traitOwned = rawOwned && !/^n\/a$/i.test(rawOwned) ? rawOwned : undefined;
    const palmonInherit = rawInherit && !/^n\/a$/i.test(rawInherit) ? rawInherit : undefined;

    const baseId = `trait-${slugifyTrait(name)}-${rarity.toLowerCase()}`;
    const count = usedIds.get(baseId) ?? 0;
    usedIds.set(baseId, count + 1);
    const id = count === 0 ? baseId : `${baseId}-${count + 1}`;

    const isWork = category === 'Worker & Camp Traits';
    const isNegative = rarity === 'C';

    parsed.push({
      id,
      name,
      category,
      rarity,
      rarityColor,
      isNegative,
      traitOwned,
      palmonInherit,
      iconName: isWork ? 'hammer' : 'sword',
      effectDescription,
      applicableSituations: isWork
        ? 'Camp station assignments, production buildings, training, healing, research, and construction.'
        : 'Combat squads across PvE, Arena, PvP skirmishes, and Boss battles.',
      recommendedUsage: isNegative
        ? 'Penalty trait — replace or avoid inheriting onto core combat or camp worker Palmon.'
        : isWork
          ? 'Assign Palmon with this trait to the matching camp station to benefit from the passive bonus.'
          : 'Prioritize on core 5-slot squad Palmon whose role matches this stat boost.',
      guidelines: [
        isNegative
          ? 'C-tier traits apply negative stat or work penalties.'
          : `${rarity}-tier ${isWork ? 'work' : 'combat'} trait synced from the connected Google Sheet.`,
      ],
      source: 'Connected Traits Google Sheet',
      verificationStatus: 'Verified Community',
      linkedGuideId: isWork ? 'guide-camp-hq-progression' : 'guide-power-system-breakdown',
    });
  });

  return parsed;
}

export async function fetchPublicTraitsSheetData(): Promise<string[][]> {
  const csvUrl = `https://docs.google.com/spreadsheets/d/${CONNECTED_PALMANAC_SPREADSHEET_ID}/export?format=csv&gid=${CONNECTED_TRAITS_GID}`;
  const res = await fetch(csvUrl, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Unable to fetch traits Google Sheet (${res.status})`);
  }
  const csvText = await res.text();
  if (!csvText.trim()) return [];
  return parseCsvRows(csvText).filter((row) => row.some((cell) => cell.trim().length > 0));
}
