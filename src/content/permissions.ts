import type { PermissionState, Song } from './types';

/** Only these states count as permission. `unknown`, `pending` and `restricted` are never treated as granted. */
const GRANTED: readonly PermissionState[] = ['granted', 'owned', 'public-domain'];

export function isPermitted(state: PermissionState | undefined): boolean {
  return state !== undefined && GRANTED.includes(state);
}

/**
 * A printable chord sheet reproduces lyrics and the arrangement's chords, so both
 * permissions must be granted independently. Offline-download permission is unrelated.
 */
export function canExportSheet(song: Song): boolean {
  return song.arrangements.length > 0 && isPermitted(song.permissions.lyrics) && isPermitted(song.permissions.arrangements);
}
