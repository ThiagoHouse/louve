export interface SongLine {
  text: string;
  section: string;
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  lines: SongLine[];
  sections: string[];
  addedAt: number;
}
