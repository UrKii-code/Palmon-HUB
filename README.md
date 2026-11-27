# PALMON HUB — The Survivor's Knowledge Hub

**PALMON HUB** (*Survive. Evolve. Dominate.*) is a public, static-first, anonymous knowledge website and Progressive Web App (PWA) for **Palmon Survival** players (`http://com.funfizz.palmon.gp`).

All guides, databases, roadmaps, and tools are publicly accessible with **no login, no registration, no backend, no Firebase, and no Supabase**. Optional personal features (bookmarks, recently viewed guides, personal notes, daily/weekly checklists, squad slots, and search history) are saved exclusively in the user's current browser via `localStorage`.

---

## Knowledge Sections

1. **Home** — Hero search trigger, quick category cards, Season 1–3 shortcuts, Featured, Latest, Curated Essential, F2P, and Community/Guild guides.
2. **Guide Library** — Multi-filter search across 20 categories, seasons (`S1`–`S3`), spending profiles (`F2P`, `Low Spender`, `P2W`), difficulty, guide type, and transcribed infographic image text.
3. **Camp & Power** — HQ progression order, buildings, technology, research, worker traits, base automation, resource saving, and power category breakdowns.
4. **Palmon & Combat** — Palmon database, side-by-side Palmon comparison (up to 3 units), skill profiles, and 12 Combat strategy subcategories.
5. **Season Guides** — Dedicated landing tabs for **Season 1**, **Season 2**, and **Season 3** with 5-stage visual progression roadmaps and browser-local prep checklists.
6. **Explorer** — Searchable **Titles Database**, side-by-side title comparison, map sectors, territory, temples, daily investigations, intel, and radar guides.
7. **Events & Activities** — Event breakdown templates (with unconfirmed dates explicitly labeled), Guild Duel, rallies, raids, and daily/weekly routines.
8. **Tools** — Daily/weekly checklist, pure-math build timer calculator, user-input power breakdown tracker, Palmon/Title comparisons, 5-slot squad role planner, and season prep checklist.
9. **Bookmarks** — Browser-local bookmarked guides, recently viewed guides, saved Palmon, personal guide notes, and display preferences.

---

## Content Structure (`src/content/`)

All knowledge content is stored in structured TypeScript/JSON-style modules under `src/content/` so new guides, images, Palmon, titles, or season updates can be added without changing UI components:

```text
src/content/
├── media.ts                               # Static image asset imports
├── guides/
│   ├── index.ts                           # Combines all guide modules into ALL_GUIDES
│   ├── beginner/starterGuides.ts          # Beginner & F2P guides
│   ├── camp/campAndPowerGuides.ts         # Camp, HQ, Buildings, Power & Resource guides
│   ├── palmon/palmonAndCombatGuides.ts    # Palmon, Squad Synergy, Elements & Combat guides
│   ├── explorer/explorerAndTitleGuides.ts # Explorer, Titles, Map & Radar guides
│   └── seasons/seasonAndEventGuides.ts    # Season 1–3, Guild Duel & Event guides
├── seasons/seasonsData.ts                 # Season 1, Season 2 & Season 3 roadmaps & checklists
├── palmon/palmonData.ts                   # Palmon profiles & 12 Combat topic references
├── buildings/buildingsAndResourcesData.ts # Buildings, Power categories & Resources
├── titles/explorerAndTitlesData.ts        # Titles database & 14 Explorer topic references
└── events/eventsAndActivitiesData.ts      # Event templates, Activities & default checklist tasks
```

### How to Add a New Guide

1. Open or create a module under `src/content/guides/<topic>/`.
2. Add a `Guide` object matching `src/types/companion.ts` (including `verificationStatus`: `'Official' | 'Verified Community' | 'Community Strategy' | 'Personal Opinion' | 'Unverified' | 'Needs Update' | 'Sample Content'`).
3. If your guide includes infographic screenshots, place them under `src/assets/images/` (or `public/`), attach them in `images: GuideImage[]`, and populate `transcription` so the Global Search indexes the image text automatically.
4. Export and append the array in `src/content/guides/index.ts`.

### Content Integrity Rules

- Never fabricate Palmon stats/multipliers, HQ upgrade costs, event dates, title percentages, or view counts.
- Mark unconfirmed or placeholder entries clearly using `verificationStatus: 'Unverified'` or `'Sample Content'`.

---

## Development & Static Deployment

```bash
# Install dependencies
npm install

# Run local development server
npm run dev

# Build static production bundle into dist/
npm run build
```

The production build outputs a static SPA + PWA (`dist/index.html`, `dist/manifest.webmanifest`, `dist/sw.js`, `dist/sitemap.xml`, `dist/robots.txt`) suitable for **GitHub Pages** or **Cloudflare Pages** with zero server runtime required.
