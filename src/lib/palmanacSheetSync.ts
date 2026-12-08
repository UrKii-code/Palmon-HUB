import {
  PalmonElement,
  PalmonEntry,
  PalmonEvolutionStage,
  PalmonEvolutionStageNode,
  PalmonRarity,
} from '../types/companion';
import { isSafeHttpsUrl } from './googleSheetsClient';

export const CONNECTED_PALMANAC_SPREADSHEET_ID =
  '1EyXTvHAgQPkmHjiJEOHgaBQ-ESB4Tr4Y-dcduPnbPNY';
export const CONNECTED_PALMANAC_GID = '0';
export const CONNECTED_PALMANAC_SHEET_URL =
  'https://docs.google.com/spreadsheets/d/1EyXTvHAgQPkmHjiJEOHgaBQ-ESB4Tr4Y-dcduPnbPNY/edit?gid=0#gid=0';

const CANONICAL_NAME_ALIASES: Record<string, string> = {
  scorphelas: 'Scorphelias',
  pyregeist: 'Pyrogeist',
  hoorif: 'Hoofrit',
  baboon: 'Baboom',
  leafergarfe: 'Leafergarde',
  scorceray: 'Sorceray',
};

export function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i += 1) {
    const ch = csvText[i];

    if (inQuotes) {
      if (ch === '"') {
        if (csvText[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r') {
      if (csvText[i + 1] === '\n') {
        i += 1;
      }
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else if (ch === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows;
}

function toTitleCase(text: string): string {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

export function normalizeSheetPalmonName(raw?: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed || /^n\/a$/i.test(trimmed)) return '';

  // Repair accidental Find-and-Replace ("na" -> "N/A") embedded inside words like "gN/Ashfin"
  const repaired = trimmed.replace(/n\/a/gi, 'na');
  const lower = repaired.toLowerCase().trim();
  if (CANONICAL_NAME_ALIASES[lower]) {
    return CANONICAL_NAME_ALIASES[lower];
  }
  return toTitleCase(repaired);
}

function normalizeSheetRarity(raw?: string): PalmonRarity {
  const clean = (raw || '').trim().toLowerCase();
  if (clean === 'mythic' || clean === 'mytic') return 'Mythic';
  if (clean === 'ur') return 'UR';
  if (clean === 'ssr') return 'SSR';
  if (clean === 'sr') return 'SR';
  return 'Unverified';
}

function normalizeSheetElement(raw?: string): PalmonElement {
  const clean = (raw || '').trim().toLowerCase();
  if (clean === 'fire') return 'Fire';
  if (clean === 'water') return 'Water';
  if (clean === 'earth') return 'Earth';
  if (clean === 'electric') return 'Electric';
  if (clean === 'nature') return 'Nature';
  if (clean === 'dark') return 'Dark';
  if (clean === 'light') return 'Light';
  return 'Unknown';
}

function normalizeFormationRow(
  raw?: string
): 'Frontliner' | 'Backliner' | 'Unknown' | undefined {
  const clean = (raw || '').trim().toLowerCase();
  if (!clean || clean === 'n/a') return undefined;
  if (clean.includes('front')) return 'Frontliner';
  if (clean.includes('back')) return 'Backliner';
  return 'Unknown';
}

function cleanSheetUrl(raw?: string): string | undefined {
  const trimmed = (raw || '').trim();
  if (!trimmed || /^n\/a$/i.test(trimmed)) return undefined;
  return isSafeHttpsUrl(trimmed) ? trimmed : undefined;
}

function slugId(name: string): string {
  return (
    'palmon-' +
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
  );
}

function findHeaderMap(headers: string[]) {
  const normalized = headers.map((h) => h.trim().toLowerCase().replace(/\s+/g, ' '));
  return {
    rarity: normalized.indexOf('rarity'),
    element: normalized.indexOf('element'),
    unevolved: normalized.indexOf('unevolved'),
    unevolvedImg: normalized.indexOf('unevolved_image_url'),
    evolution: normalized.indexOf('evolution'),
    evolutionImg: normalized.indexOf('evolution_image_url'),
    mega: normalized.indexOf('mega evolution'),
    megaImg: normalized.indexOf('mega_evolution_image_url'),
    backgroundImg: normalized.indexOf('background_image_url'),
    formationRow: normalized.indexOf('formation_row'),
  };
}

export function isPalmanacFormatRows(rows: string[][]): boolean {
  if (rows.length < 2) return false;
  const cols = findHeaderMap(rows[0]);
  return cols.rarity >= 0 && cols.element >= 0 && cols.unevolved >= 0;
}

export function mergePalmanacFromSheetRows(
  rows: string[][],
  baseline: PalmonEntry[]
): PalmonEntry[] {
  if (!isPalmanacFormatRows(rows)) {
    return baseline;
  }

  const cols = findHeaderMap(rows[0]);
  const sampleEntries = baseline.filter((p) => p.verificationStatus === 'Sample Content');
  const realBaseline = baseline.filter((p) => p.verificationStatus !== 'Sample Content');
  const baselineByName = new Map(realBaseline.map((p) => [p.name.toLowerCase(), p]));

  const collected: Array<{ entry: PalmonEntry; stageRank: number; rowIndex: number }> = [];
  const seenIds = new Set<string>();

  rows.slice(1).forEach((row, rowIndex) => {
    const rarity = normalizeSheetRarity(row[cols.rarity]);
    const element = normalizeSheetElement(row[cols.element]);
    const backgroundImageUrl =
      cols.backgroundImg >= 0 ? cleanSheetUrl(row[cols.backgroundImg]) : undefined;
    const sheetFormationRow =
      cols.formationRow >= 0 ? normalizeFormationRow(row[cols.formationRow]) : undefined;

    const stageDefs: Array<{
      stage: Exclude<PalmonEvolutionStage, 'Unknown'>;
      stageRank: number;
      name: string;
      sheetImageUrl?: string;
    }> = [];

    const unevolvedName = normalizeSheetPalmonName(row[cols.unevolved]);
    if (!unevolvedName) return;

    stageDefs.push({
      stage: 'Unevolved',
      stageRank: 0,
      name: unevolvedName,
      sheetImageUrl: cols.unevolvedImg >= 0 ? cleanSheetUrl(row[cols.unevolvedImg]) : undefined,
    });

    const evoName = cols.evolution >= 0 ? normalizeSheetPalmonName(row[cols.evolution]) : '';
    if (evoName) {
      stageDefs.push({
        stage: 'Evolution',
        stageRank: 1,
        name: evoName,
        sheetImageUrl: cols.evolutionImg >= 0 ? cleanSheetUrl(row[cols.evolutionImg]) : undefined,
      });
    }

    const megaName = cols.mega >= 0 ? normalizeSheetPalmonName(row[cols.mega]) : '';
    if (megaName) {
      stageDefs.push({
        stage: 'Mega Evolution',
        stageRank: 2,
        name: megaName,
        sheetImageUrl: cols.megaImg >= 0 ? cleanSheetUrl(row[cols.megaImg]) : undefined,
      });
    }

    const evolutionLine: PalmonEvolutionStageNode[] =
      stageDefs.length > 1
        ? stageDefs.map((sd) => {
            const existing = baselineByName.get(sd.name.toLowerCase());
            return {
              stage: sd.stage,
              palmonId: existing?.id || slugId(sd.name),
              name: sd.name,
              imageUrl: sd.sheetImageUrl || existing?.imageUrl,
              verificationStatus: 'Verified Community',
            };
          })
        : [];

    stageDefs.forEach((sd, idx) => {
      const existing = baselineByName.get(sd.name.toLowerCase());
      const id = existing?.id || slugId(sd.name);
      if (seenIds.has(id)) return;
      seenIds.add(id);

      const resolvedImage = sd.sheetImageUrl || existing?.imageUrl;
      const resolvedBackground = backgroundImageUrl || existing?.backgroundImageUrl;
      const resolvedFormationRow = sheetFormationRow || existing?.formationRow || 'Unknown';
      const parentName = idx > 0 ? stageDefs[idx - 1].name : undefined;

      const roleExplanation =
        resolvedFormationRow === 'Frontliner'
          ? 'Listed as a Frontliner (Front Row) in the connected Palmanac sheet. Specific combat class (Tank, DPS, or Support) is not yet verified.'
          : resolvedFormationRow === 'Backliner'
            ? 'Listed as a Backliner (Back Row) in the connected Palmanac sheet. Specific combat class (Tank, DPS, or Support) is not yet verified.'
            : 'Formation row and specific combat role are not yet verified.';

      const recommendedUse =
        resolvedFormationRow === 'Frontliner'
          ? 'Front Row positioning (detailed skill and mode ratings pending verification).'
          : resolvedFormationRow === 'Backliner'
            ? 'Back Row positioning (detailed skill and mode ratings pending verification).'
            : 'Not available';

      const merged: PalmonEntry = existing
        ? {
            ...existing,
            name: sd.name,
            imageUrl: resolvedImage,
            backgroundImageUrl: resolvedBackground,
            formationRow: resolvedFormationRow,
            roleExplanation,
            recommendedUse,
            rarity: rarity !== 'Unverified' ? rarity : existing.rarity,
            element: element !== 'Unknown' ? element : existing.element,
            evolutionStage: sd.stage,
            evolutionLine,
            description: parentName
              ? `${rarity} ${element} Palmon (${sd.stage}) — evolves from ${parentName}.`
              : `${rarity} ${element} Palmon (${sd.stage}) synced from connected Google Sheet.`,
          }
        : {
            id,
            name: sd.name,
            imageUrl: resolvedImage,
            backgroundImageUrl: resolvedBackground,
            rarity,
            element,
            evolutionStage: sd.stage,
            evolutionLine,
            role: 'Unknown',
            formationRow: resolvedFormationRow,
            seasons: [],
            f2pUsability: 'Unverified',
            description: parentName
              ? `${rarity} ${element} Palmon (${sd.stage}) — evolves from ${parentName}.`
              : `${rarity} ${element} Palmon (${sd.stage}) synced from connected Google Sheet.`,
            roleExplanation,
            pvpUsage: '',
            pveUsage: '',
            bossUsage: '',
            skills: [],
            strengths: [],
            weaknesses: [],
            recommendedUse,
            buildRecommendations:
              'Not available — detailed skills, traits, and mode builds are pending verification.',
            teamSynergy: '',
            relatedGuideIds: [],
            source: 'Connected Palmanac Google Sheet',
            sources: [CONNECTED_PALMANAC_SHEET_URL],
            verificationStatus: 'Verified Community',
            isIncomplete: true,
            updatedAt: new Date().toISOString().slice(0, 10),
          };

      collected.push({ entry: merged, stageRank: sd.stageRank, rowIndex });
    });
  });

  if (collected.length === 0) {
    return baseline;
  }

  collected.sort((a, b) => {
    if (a.stageRank !== b.stageRank) return a.stageRank - b.stageRank;
    return a.rowIndex - b.rowIndex;
  });

  return [...collected.map((c) => c.entry), ...sampleEntries];
}

export function buildPalmanacMasterSheetRows(entries: PalmonEntry[]): string[][] {
  const real = entries.filter((p) => p.verificationStatus !== 'Sample Content');
  const byId = new Map(real.map((p) => [p.id, p]));
  const unevolved = real.filter((p) => p.evolutionStage === 'Unevolved');

  const rows: string[][] = [
    [
      'rarity',
      'element',
      'unevolved',
      'unevolved_image_url',
      'evolution',
      'evolution_image_url',
      'mega evolution',
      'mega_evolution_image_url',
      'background_image_url',
      'formation_row',
    ],
  ];

  for (const base of unevolved) {
    const evoNode = base.evolutionLine?.find((n) => n.stage === 'Evolution');
    const megaNode = base.evolutionLine?.find((n) => n.stage === 'Mega Evolution');
    const evoEntry = evoNode?.palmonId ? byId.get(evoNode.palmonId) : undefined;
    const megaEntry = megaNode?.palmonId ? byId.get(megaNode.palmonId) : undefined;
    const formationLabel =
      base.formationRow === 'Frontliner'
        ? 'front row'
        : base.formationRow === 'Backliner'
          ? 'back row'
          : '';

    rows.push([
      base.rarity,
      base.element,
      base.name,
      base.imageUrl || '',
      evoEntry?.name || evoNode?.name || 'N/A',
      evoEntry?.imageUrl || evoNode?.imageUrl || '',
      megaEntry?.name || megaNode?.name || 'N/A',
      megaEntry?.imageUrl || megaNode?.imageUrl || '',
      base.backgroundImageUrl || '',
      formationLabel,
    ]);
  }

  return rows;
}

export async function fetchPublicPalmanacSheetRows(): Promise<string[][]> {
  const csvUrl = `https://docs.google.com/spreadsheets/d/${CONNECTED_PALMANAC_SPREADSHEET_ID}/export?format=csv&gid=${CONNECTED_PALMANAC_GID}`;
  const res = await fetch(csvUrl, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Unable to fetch connected Google Sheet (${res.status})`);
  }
  const csvText = await res.text();
  return parseCsvRows(csvText);
}
