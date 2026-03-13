'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Song, SongLine } from '@/app/types/song';
import { getSongById } from '@/app/lib/storage';

export default function Apresentacao() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [song, setSong] = useState<Song | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const activeRef = useRef<HTMLDivElement>(null);

  // Load controls visibility preference
  useEffect(() => {
    const saved = localStorage.getItem('showControls');
    if (saved !== null) {
      setShowControls(saved === 'true');
    }
  }, []);

  useEffect(() => {
    const found = getSongById(id);
    if (!found) {
      router.push('/');
      return;
    }
    setSong(found);
  }, [id, router]);

  const goNext = useCallback(() => {
    if (!song) return;
    setActiveIndex((i) => Math.min(i + 1, song.lines.length - 1));
  }, [song]);

  const goPrev = useCallback(() => {
    setActiveIndex((i) => Math.max(i - 1, 0));
  }, []);

  const goToIndex = useCallback((index: number) => {
    setActiveIndex(index);
  }, []);

  const toggleControls = useCallback(() => {
    setShowControls((prev) => {
      const newValue = !prev;
      localStorage.setItem('showControls', String(newValue));
      return newValue;
    });
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === ' ' || e.key === 'PageDown') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'Home') {
        e.preventDefault();
        setActiveIndex(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        if (song) setActiveIndex(song.lines.length - 1);
      } else if (e.key === 'Escape') {
        router.push('/');
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen();
      } else if (e.key === 'c' || e.key === 'C' || e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        toggleControls();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [goNext, goPrev, song, router, toggleControls]);

  // Scroll active line into view
  useEffect(() => {
    activeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [activeIndex]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  if (!song) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0d1525] text-white/30 text-sm">
        Carregando...
      </div>
    );
  }

  const getLineOpacity = (index: number): number => {
    const diff = Math.abs(index - activeIndex);
    if (diff === 0) return 1;
    if (diff === 1) return 0.45;
    if (diff === 2) return 0.25;
    return 0.12;
  };

  const getLineScale = (index: number): string => {
    const diff = Math.abs(index - activeIndex);
    if (diff === 0) return 'scale-100';
    return 'scale-95';
  };

  const getLineFontSize = (index: number): string => {
    const diff = Math.abs(index - activeIndex);
    if (diff === 0) return 'text-4xl sm:text-5xl font-bold';
    if (diff === 1) return 'text-2xl sm:text-3xl font-medium';
    return 'text-xl sm:text-2xl font-normal';
  };

  // Group consecutive lines by section for sidebar display
  const currentSection = song.lines[activeIndex]?.section;

  return (
    <div
      className="min-h-screen flex flex-col select-none overflow-hidden"
      style={{
        background: 'linear-gradient(160deg, #1a2744 0%, #0d1b3e 40%, #0a1225 100%)',
      }}
    >
      {/* Top bar */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-white/10 bg-black/20 backdrop-blur-sm shrink-0">
        <button
          onClick={() => router.push('/')}
          className="flex items-center gap-2 text-white/40 hover:text-white/80 text-sm transition-colors"
        >
          ← Voltar
        </button>

        <div className="text-center flex-1 px-4">
          <p className="text-white font-semibold text-sm truncate">{song.title}</p>
          {song.artist && (
            <p className="text-white/35 text-xs truncate">{song.artist}</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-white/30 text-xs hidden sm:block">
            {activeIndex + 1}/{song.lines.length}
          </span>
          <button
            onClick={toggleFullscreen}
            className="text-white/40 hover:text-white/80 text-lg transition-colors p-1"
            title="Fullscreen (F)"
          >
            {isFullscreen
              ? <span>&#x2715;</span>
              : <span>&#x2922;</span>
            }
          </button>
        </div>
      </div>

      {/* Section badge */}
      {currentSection && (
        <div className="flex justify-center pt-4 shrink-0">
          <span className="text-xs text-blue-300/60 bg-blue-500/10 border border-blue-400/20 px-3 py-1 rounded-full tracking-wider uppercase">
            {currentSection}
          </span>
        </div>
      )}

      {/* Lines display - click area */}
      <div
        className="flex-1 flex flex-col justify-center items-center px-6 sm:px-16 py-4 cursor-pointer overflow-hidden"
        onClick={goNext}
      >
        <div className="w-full max-w-3xl space-y-1">
          {song.lines.map((line: SongLine, index: number) => {
            const isActive = index === activeIndex;
            // Only render lines close to the active one for performance and visual clarity
            const diff = Math.abs(index - activeIndex);
            if (diff > 4) return null;

            return (
              <div
                key={index}
                ref={isActive ? activeRef : null}
                onClick={(e) => {
                  e.stopPropagation();
                  goToIndex(index);
                }}
                className={`text-center leading-tight transition-all duration-300 px-2 py-1 rounded-xl cursor-pointer
                  ${getLineFontSize(index)}
                  ${getLineScale(index)}
                  ${isActive ? 'text-white' : 'text-white/60 hover:text-white/80'}
                `}
                style={{ opacity: getLineOpacity(index) }}
              >
                {line.text}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom controls */}
      {showControls && (
        <div className="shrink-0 border-t border-white/10 bg-black/20 px-5 py-3">
          <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
            {/* Prev button */}
            <button
              onClick={goPrev}
              disabled={activeIndex === 0}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-20 disabled:cursor-not-allowed transition text-sm font-medium"
            >
              ↑ Anterior
            </button>

            {/* Progress dots */}
            <div className="flex-1 flex justify-center">
              <div className="flex gap-1 items-center overflow-hidden max-w-[200px]">
                {song.lines.map((_, i) => {
                  const diff = Math.abs(i - activeIndex);
                  if (diff > 5) return null;
                  return (
                    <button
                      key={i}
                      onClick={() => goToIndex(i)}
                      className={`rounded-full transition-all ${
                        i === activeIndex
                          ? 'w-3 h-3 bg-blue-400'
                          : 'w-1.5 h-1.5 bg-white/20 hover:bg-white/40'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Next button */}
            <button
              onClick={goNext}
              disabled={activeIndex === song.lines.length - 1}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600/80 hover:bg-blue-500/80 disabled:opacity-20 disabled:cursor-not-allowed transition text-sm font-semibold"
            >
              Próxima ↓
            </button>
          </div>

          {/* Hints */}
          <p className="text-center text-white/15 text-xs mt-2 hidden sm:block">
            Clique na tela · ↑↓ · Espaço · F fullscreen · C ocultar controles · Esc voltar
          </p>
        </div>
      )}

      {/* Show controls hint when hidden */}
      {!showControls && (
        <div className="shrink-0 py-2">
          <p className="text-center text-white/10 text-xs">
            Pressione C para mostrar controles
          </p>
        </div>
      )}
    </div>
  );
}
