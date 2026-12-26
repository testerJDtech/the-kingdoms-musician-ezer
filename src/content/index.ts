import { DEMO_SONGS } from './demoSongs';
import { ADDITIONAL_SONGS, SONGBOOK_SONGS } from './songbook';
import type { Song } from './types';

export * from './types';
export { canExportSheet, isPermitted } from './permissions';
export { DEMO_SONGS } from './demoSongs';
export { SONGBOOK_SONGS, ADDITIONAL_SONGS, CATEGORY_RANGES, SOURCE_PUBLICATION, categoryForNumber } from './songbook';
export * from './setlists';
export * from './academy';
export * from './foundations';

export const ALL_SONGS: Song[] = [...DEMO_SONGS, ...SONGBOOK_SONGS, ...ADDITIONAL_SONGS];

export function getSong(id: string): Song | undefined {
  return ALL_SONGS.find((s) => s.id === id);
}
