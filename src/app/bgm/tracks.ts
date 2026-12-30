/**
 * Background music playlist. Files live in src/assets/bgm/ (served as assets/bgm/…).
 * Drop the .mp3 files into src/assets/bgm/ with the names used in `src` below; a missing file
 * shows "File missing" in the player (and is skipped while auto-advancing).
 */
export interface Track {
  id: string;
  title: string;
  subtitle: string;
  /** Square cover image */
  cover: string;
  /** Audio file URL */
  src: string;
}

export const TRACKS: Track[] = [
  { id: 'aathiram', title: 'Aathiram', subtitle: 'Portfolio BGM', cover: 'assets/bgm/covers/cover-05.svg', src: 'assets/bgm/aathiram.mp3' },
  { id: 'roody-theme', title: 'Roody Theme', subtitle: 'Portfolio BGM', cover: 'assets/bgm/covers/cover-04.svg', src: 'assets/bgm/roody-theme.mp3' },
  { id: 'rathinamo', title: 'Rathinamo', subtitle: 'Portfolio BGM', cover: 'assets/bgm/covers/cover-03.svg', src: 'assets/bgm/rathinamo.mp3' },
  { id: 'dude', title: 'Dude', subtitle: 'Portfolio BGM', cover: 'assets/bgm/covers/cover-01.svg', src: 'assets/bgm/dude.mp3' },
  { id: 'judas-kiss', title: 'Judas Kiss', subtitle: 'Portfolio BGM', cover: 'assets/bgm/covers/cover-02.svg', src: 'assets/bgm/judas-kiss.mp3' },
];
