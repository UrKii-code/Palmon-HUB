import { Guide } from '../../types/companion';
import { STARTER_GUIDES } from './beginner/starterGuides';
import { CAMP_AND_POWER_GUIDES } from './camp/campAndPowerGuides';
import { PALMON_AND_COMBAT_GUIDES } from './palmon/palmonAndCombatGuides';
import { EXPLORER_AND_TITLE_GUIDES } from './explorer/explorerAndTitleGuides';
import { SEASON_AND_EVENT_GUIDES } from './seasons/seasonAndEventGuides';

export const ALL_GUIDES: Guide[] = [
  ...STARTER_GUIDES,
  ...CAMP_AND_POWER_GUIDES,
  ...PALMON_AND_COMBAT_GUIDES,
  ...EXPLORER_AND_TITLE_GUIDES,
  ...SEASON_AND_EVENT_GUIDES,
];
