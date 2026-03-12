import { Song, SongLine } from '../types/song';

export function parseSongFile(content: string, filename: string): Song {
  const rawLines = content.split('\n').map((l) => l.trim());

  let title = filename.replace(/\.txt$/i, '');
  let artist = '';
  const songLines: SongLine[] = [];
  const sections: string[] = [];
  let currentSection = '';

  for (const line of rawLines) {
    if (!line) continue;

    const titleMatch = line.match(/^\[titulo\]\s*(.+)$/i);
    const artistMatch = line.match(/^\[artista\]\s*(.+)$/i);
    const sectionMatch = line.match(/^\[secao\]\s*(.+)$/i);

    if (titleMatch) {
      title = titleMatch[1];
    } else if (artistMatch) {
      artist = artistMatch[1];
    } else if (sectionMatch) {
      currentSection = sectionMatch[1];
      if (!sections.includes(currentSection)) {
        sections.push(currentSection);
      }
    } else {
      songLines.push({ text: line, section: currentSection });
    }
  }

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    title,
    artist,
    lines: songLines,
    sections,
    addedAt: Date.now(),
  };
}
