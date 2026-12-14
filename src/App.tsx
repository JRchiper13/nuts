import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { useAudioEngine } from './audio/useAudioEngine';
import { AtmosphericBackground } from './components/AtmosphericBackground';
import { LyricSceneAnimation } from './components/LyricSceneAnimation';
import { SyncedLyricsPanel } from './components/SyncedLyricsPanel';
import { NUTS_TRACK } from './data/initialCatalog';
import { formatTime, getActiveLyricIndex } from './utils/lrc';

export default function App() {
  const engine = useAudioEngine(NUTS_TRACK);

  const activeIndex = useMemo(
    () => getActiveLyricIndex(NUTS_TRACK.lyrics, engine.currentTime),
    [engine.currentTime]
  );

  const activeLine =
    activeIndex >= 0 ? NUTS_TRACK.lyrics[activeIndex] : NUTS_TRACK.lyrics[0];

  const safeDuration = engine.duration > 0 ? engine.duration : NUTS_TRACK.duration;
  const progressPct =
    safeDuration > 0
      ? Math.min(100, Math.max(0, (engine.currentTime / safeDuration) * 100))
      : 0;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.code === 'Space') {
        e.preventDefault();
        void engine.togglePlay();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        void engine.seek(engine.currentTime + 5);
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        void engine.seek(engine.currentTime - 5);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [engine]);

  return (
    <div className="min-h-screen relative text-[#F3F4F6] flex items-center justify-center p-4 sm:p-8">
      <AtmosphericBackground
        scene={activeLine.scene}
        isPlaying={engine.isPlaying}
        getAnalyser={engine.getAnalyser}
      />

      <main className="w-full max-w-[1160px] grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        {/* LADO IZQUIERDO: La canción + animación referenciada a la letra */}
        <section className="md:col-span-6 rounded-3xl bg-[#0D1018]/72 backdrop-blur-xl border border-white/12 p-6 flex flex-col justify-between gap-6 shadow-2xl">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              {NUTS_TRACK.title}
            </h1>
            <p className="text-sm text-[#94A3B8] mt-1">
              {NUTS_TRACK.artist}
              <span aria-hidden="true"> · </span>
              {formatTime(safeDuration)}
            </p>
          </div>

          <LyricSceneAnimation
            scene={activeLine.scene}
            sceneLabel={activeLine.sceneLabel}
            activeLyricText={activeLine.text}
            isPlaying={engine.isPlaying}
            getAnalyser={engine.getAnalyser}
          />

          {/* Controles esenciales de reproducción */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <span className="font-mono-tabular text-xs text-[#CBD5E1] w-11 text-right shrink-0">
                {formatTime(engine.currentTime)}
              </span>

              <input
                type="range"
                min={0}
                max={safeDuration}
                step={0.1}
                value={Math.min(engine.currentTime, safeDuration)}
                onChange={(e) => void engine.seek(parseFloat(e.target.value))}
                aria-label="Progreso de la canción"
                className="cadencia-slider w-full"
                style={{
                  background: `linear-gradient(to right, #E5984B ${progressPct}%, rgba(255,255,255,0.16) ${progressPct}%)`,
                  height: '5px',
                  borderRadius: '9999px',
                }}
              />

              <span className="font-mono-tabular text-xs text-[#94A3B8] w-11 shrink-0">
                {formatTime(safeDuration)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void engine.togglePlay()}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#E5984B] hover:bg-[#F0A85D] text-[#0B0D10] transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  {engine.isBuffering ? (
                    <span className="w-4 h-4 border-2 border-[#0B0D10]/30 border-t-[#0B0D10] rounded-full animate-spin" />
                  ) : engine.isPlaying ? (
                    <Pause className="w-4 h-4 fill-current" />
                  ) : (
                    <Play className="w-4 h-4 fill-current" />
                  )}
                  {engine.isPlaying ? 'Pausar' : 'Reproducir'}
                </button>

                <button
                  type="button"
                  onClick={() => void engine.seek(0, true)}
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-[#CBD5E1] hover:text-white border border-white/10 transition-colors cursor-pointer"
                  title="Reiniciar canción"
                  aria-label="Reiniciar canción"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2.5 w-32">
                <button
                  type="button"
                  onClick={engine.toggleMute}
                  className="text-[#94A3B8] hover:text-white transition-colors cursor-pointer"
                  aria-label={engine.isMuted ? 'Activar sonido' : 'Silenciar'}
                >
                  {engine.isMuted || engine.volume === 0 ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>

                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={engine.isMuted ? 0 : engine.volume}
                  onChange={(e) => engine.setVolume(parseFloat(e.target.value))}
                  aria-label="Volumen"
                  className="cadencia-slider w-full"
                  style={{
                    background: `linear-gradient(to right, #CBD5E1 ${(engine.isMuted ? 0 : engine.volume) * 100}%, rgba(255,255,255,0.16) ${(engine.isMuted ? 0 : engine.volume) * 100}%)`,
                    height: '4px',
                    borderRadius: '9999px',
                  }}
                />
              </div>
            </div>

            {engine.audioError && (
              <p className="text-xs text-red-400">{engine.audioError}</p>
            )}
          </div>
        </section>

        {/* LADO DERECHO: Letra sincronizada */}
        <section className="md:col-span-6 rounded-3xl bg-[#0D1018]/72 backdrop-blur-xl border border-white/12 p-6 shadow-2xl flex flex-col">
          <SyncedLyricsPanel
            track={NUTS_TRACK}
            currentTime={engine.currentTime}
            isPlaying={engine.isPlaying}
            onSeek={(t) => void engine.seek(t, true)}
          />
        </section>
      </main>
    </div>
  );
}
