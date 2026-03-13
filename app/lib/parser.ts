import { Song, SongLine } from '../types/song';

export function parseSongFile(content: string, filename: string): Song {
  const rawLines = content.split('\n').map((l) => l.trim());

  // Extract title and artist from filename
  const filenameWithoutExt = filename.replace(/\.txt$/i, '');
  const parts = filenameWithoutExt.split(' - ');
  const title = parts[0].trim();
  const artist = parts.length > 1 ? parts.slice(1).join(' - ').trim() : '';
  
  const songLines: SongLine[] = [];
  const sections: string[] = [];
  let currentSection = '';

  for (const line of rawLines) {
    if (!line) continue;

    const sectionMatch = line.match(/^\[secao\]\s*(.+)$/i);

    if (sectionMatch) {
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
