'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Song } from './types/song';
import { getSongs, saveSong, deleteSong } from './lib/storage';
import { parseSongFile } from './lib/parser';

export default function Library() {
  const [songs, setSongs] = useState<Song[]>([]);
  const [dragging, setDragging] = useState(false);
  const [search, setSearch] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    setSongs(getSongs());
  }, []);

  const handleFiles = async (files: FileList | File[]) => {
    const fileArray = Array.from(files).filter((f) =>
      f.name.toLowerCase().endsWith('.txt')
    );
    for (const file of fileArray) {
      const content = await file.text();
      const song = parseSongFile(content, file.name);
      saveSong(song);
    }
    setSongs(getSongs());
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleDelete = (id: string, title: string) => {
    if (confirm(`Remover "${title}"?`)) {
      deleteSong(id);
      setSongs(getSongs());
    }
  };

  const filteredSongs = songs.filter(
    (s) =>
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.artist.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white">
      {/* Header */}
      <header className="border-b border-white/10 backdrop-blur-sm sticky top-0 z-10 bg-slate-900/60">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">&#9834;</span>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Louve</h1>
              <p className="text-xs text-white/40">Letras para projeção</p>
            </div>
          </div>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 active:scale-95 transition-all px-4 py-2 rounded-xl text-sm font-semibold shadow-lg shadow-blue-900/40"
          >
            <span className="text-base">+</span> Adicionar música
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && handleFiles(e.target.files)}
          />
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        {/* Search */}
        {songs.length > 0 && (
          <input
            type="text"
            placeholder="Buscar música ou artista..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition"
          />
        )}

        {/* Drop zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all select-none
            ${dragging
              ? 'border-blue-400 bg-blue-500/10 scale-[1.02]'
              : 'border-white/15 hover:border-white/30 hover:bg-white/[0.03]'
            }`}
        >
          <div className="text-4xl mb-3">&#128194;</div>
          <p className="text-white/60 text-sm font-medium">
            Arraste arquivos <span className="text-blue-400 font-bold">.txt</span> aqui
          </p>
          <p className="text-white/30 text-xs mt-1">ou clique para selecionar</p>
        </div>

        {/* Song grid */}
        {filteredSongs.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSongs.map((song) => (
              <SongCard
                key={song.id}
                song={song}
                onPresent={() => router.push(`/apresentacao/${song.id}`)}
                onDelete={() => handleDelete(song.id, song.title)}
              />
            ))}
          </div>
        ) : songs.length > 0 ? (
          <p className="text-center text-white/30 py-10">Nenhuma música encontrada.</p>
        ) : (
          <div className="text-center py-16 space-y-2">
            <p className="text-white/20 text-sm">Nenhuma música adicionada ainda.</p>
            <p className="text-white/15 text-xs">
              Adicione arquivos .txt para começar
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

function SongCard({
  song,
  onPresent,
  onDelete,
}: {
  song: Song;
  onPresent: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="group bg-white/5 hover:bg-white/[0.08] border border-white/10 hover:border-white/20 rounded-2xl p-5 flex flex-col gap-3 transition-all">
      <div className="flex-1">
        <div className="flex items-start justify-between gap-2">
          <span className="text-xl">&#9835;</span>
          <button
            onClick={onDelete}
            className="opacity-0 group-hover:opacity-100 text-white/30 hover:text-red-400 transition-all p-1 rounded-lg hover:bg-red-500/10 text-xs"
            title="Remover"
          >
            &times;
          </button>
        </div>
        <h2 className="font-semibold text-base mt-2 leading-tight">{song.title}</h2>
        {song.artist && (
          <p className="text-white/40 text-xs mt-1">{song.artist}</p>
        )}
        <div className="flex gap-2 mt-3 flex-wrap">
          <span className="text-xs bg-white/[0.08] text-white/40 rounded-full px-2 py-0.5">
            {song.lines.length} linhas
          </span>
          {song.sections.length > 0 && (
            <span className="text-xs bg-white/[0.08] text-white/40 rounded-full px-2 py-0.5">
              {song.sections.length} seções
            </span>
          )}
        </div>
      </div>
      <button
        onClick={onPresent}
        className="w-full bg-blue-600 hover:bg-blue-500 active:scale-95 transition-all py-2.5 rounded-xl text-sm font-semibold shadow-lg shadow-blue-900/30"
      >
        &#9654; Apresentar
      </button>
    </div>
  );
}
