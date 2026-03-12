import { Song } from '../types/song';

const STORAGE_KEY = 'louve_songs';

export function getSongs(): Song[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveSong(song: Song): void {
  const songs = getSongs();
  const existingIndex = songs.findIndex((s) => s.id === song.id);
  if (existingIndex >= 0) {
    songs[existingIndex] = song;
  } else {
    songs.unshift(song);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(songs));
}

export function deleteSong(id: string): void {
  const songs = getSongs().filter((s) => s.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(songs));
}

export function getSongById(id: string): Song | null {
  return getSongs().find((s) => s.id === id) ?? null;
}
