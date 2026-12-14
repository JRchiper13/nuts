import { Lock, Unlock } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Track } from '../types/music';
import { formatTime, getActiveLyricIndex } from '../utils/lrc';

interface SyncedLyricsPanelProps {
  track: Track;
  currentTime: number;
  isPlaying: boolean;
  onSeek: (time: number) => void;
}

export function SyncedLyricsPanel({
  track,
  currentTime,
  isPlaying,
  onSeek,
}: SyncedLyricsPanelProps) {
  const [autoScroll, setAutoScroll] = useState(true);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const lineRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const lyrics = track.lyrics;
  const activeIndex = useMemo(
    () => getActiveLyricIndex(lyrics, currentTime),
    [lyrics, currentTime]
  );

  useEffect(() => {
    if (!autoScroll || activeIndex < 0) return;
    const activeEl = lineRefs.current[activeIndex];
    const container = containerRef.current;
    if (!activeEl || !container) return;

    const targetTop =
      activeEl.offsetTop - container.clientHeight / 2 + activeEl.clientHeight / 2;
    container.scrollTo({
      top: Math.max(0, targetTop),
      behavior: 'smooth',
    });
  }, [activeIndex, autoScroll]);

  const activeLineProgress = useMemo(() => {
    if (activeIndex < 0 || !lyrics[activeIndex]) return 0;
    const start = lyrics[activeIndex].time;
    const next = lyrics[activeIndex + 1]?.time ?? (track.duration || start + 5);
    const span = Math.max(0.5, next - start);
    return Math.max(0, Math.min(1, (currentTime - start) / span));
  }, [activeIndex, currentTime, lyrics, track.duration]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
        <div className="min-w-0">
          <h2 className="font-display text-lg font-semibold text-white truncate">
            Letra sincronizada
          </h2>
          <p className="text-xs text-[#94A3B8] truncate">
            Toca cualquier verso para saltar a ese momento
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAutoScroll((v) => !v)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 border whitespace-nowrap shrink-0 ${
            autoScroll
              ? 'bg-[#E5984B]/15 text-[#E5984B] border-[#E5984B]/35'
              : 'bg-white/5 text-[#94A3B8] border-white/10 hover:text-white'
          }`}
        >
          {autoScroll ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
          Seguir
        </button>
      </div>

      <div
        ref={containerRef}
        className="relative flex-1 overflow-y-auto pr-2 py-4 space-y-1.5 max-h-[520px]"
      >
        {lyrics.map((line, index) => {
          const isActive = index === activeIndex;
          const isPast = activeIndex >= 0 && index < activeIndex;
          const isInstrumental = line.text.startsWith('♪');

          return (
            <button
              key={`${line.time}-${index}`}
              ref={(el) => {
                lineRefs.current[index] = el;
              }}
              type="button"
              onClick={() => onSeek(line.time)}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl transition-all duration-200 flex items-baseline gap-3 group cursor-pointer ${
                isActive
                  ? 'bg-[#E5984B]/14 text-white'
                  : isPast
                    ? 'text-[#64748B] hover:text-[#CBD5E1] hover:bg-white/[0.04]'
                    : 'text-[#94A3B8] hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              <span
                className={`font-mono-tabular text-[11px] shrink-0 transition-colors ${
                  isActive
                    ? 'text-[#E5984B] font-semibold'
                    : 'text-[#475569] group-hover:text-[#94A3B8]'
                }`}
              >
                {formatTime(line.time)}
              </span>

              <div className="flex-1 min-w-0">
                <p
                  className={`leading-relaxed transition-all duration-200 text-base sm:text-[17px] ${
                    isActive
                      ? 'font-semibold text-white'
                      : isInstrumental
                        ? 'italic text-sm opacity-80'
                        : 'font-normal'
                  }`}
                >
                  {line.text}
                </p>

                {isActive && isPlaying && (
                  <div className="mt-2 h-[2px] w-full bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#E5984B] transition-[width] duration-100 ease-linear"
                      style={{ width: `${Math.round(activeLineProgress * 100)}%` }}
                    />
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
