import { useCallback, useEffect, useRef, useState } from 'react';
import { Track } from '../types/music';

interface AudioGraph {
  ctx: AudioContext;
  source: MediaElementAudioSourceNode;
  analyser: AnalyserNode;
}

const graphCache = new WeakMap<HTMLAudioElement, AudioGraph>();

export function useAudioEngine(track: Track) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const graphRef = useRef<AudioGraph | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(track.duration);
  const [volume, setVolumeState] = useState(0.85);
  const [isMuted, setIsMutedState] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);

  const ensureAudioElement = useCallback(() => {
    if (!audioRef.current) {
      const el = new Audio();
      el.preload = 'metadata';
      el.crossOrigin = 'anonymous';
      el.volume = 0.85;
      el.src = track.audioUrl;
      audioRef.current = el;
    }
    return audioRef.current;
  }, [track.audioUrl]);

  const ensureGraph = useCallback(() => {
    const el = ensureAudioElement();
    const existing = graphCache.get(el);
    if (existing) {
      graphRef.current = existing;
      if (existing.ctx.state === 'suspended') {
        void existing.ctx.resume();
      }
      return existing;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const source = ctx.createMediaElementSource(el);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.82;

    source.connect(analyser);
    analyser.connect(ctx.destination);

    const graph: AudioGraph = { ctx, source, analyser };
    graphCache.set(el, graph);
    graphRef.current = graph;
    return graph;
  }, [ensureAudioElement]);

  useEffect(() => {
    const el = ensureAudioElement();

    const handleLoadedMetadata = () => {
      if (Number.isFinite(el.duration) && el.duration > 0) {
        setDuration(el.duration);
      }
      setIsBuffering(false);
    };
    const handleTimeUpdate = () => setCurrentTime(el.currentTime || 0);
    const handlePlay = () => {
      setIsPlaying(true);
      setIsBuffering(false);
      setAudioError(null);
    };
    const handlePause = () => setIsPlaying(false);
    const handleWaiting = () => setIsBuffering(true);
    const handleCanPlay = () => setIsBuffering(false);
    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };
    const handleError = () => {
      setIsPlaying(false);
      setIsBuffering(false);
      setAudioError('No se pudo cargar el archivo de audio.');
    };

    el.addEventListener('loadedmetadata', handleLoadedMetadata);
    el.addEventListener('timeupdate', handleTimeUpdate);
    el.addEventListener('play', handlePlay);
    el.addEventListener('pause', handlePause);
    el.addEventListener('waiting', handleWaiting);
    el.addEventListener('canplay', handleCanPlay);
    el.addEventListener('ended', handleEnded);
    el.addEventListener('error', handleError);

    return () => {
      el.removeEventListener('loadedmetadata', handleLoadedMetadata);
      el.removeEventListener('timeupdate', handleTimeUpdate);
      el.removeEventListener('play', handlePlay);
      el.removeEventListener('pause', handlePause);
      el.removeEventListener('waiting', handleWaiting);
      el.removeEventListener('canplay', handleCanPlay);
      el.removeEventListener('ended', handleEnded);
      el.removeEventListener('error', handleError);
    };
  }, [ensureAudioElement]);

  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    const tick = () => {
      if (audioRef.current) {
        setCurrentTime(audioRef.current.currentTime || 0);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  const togglePlay = useCallback(async () => {
    const el = ensureAudioElement();
    if (el.paused) {
      try {
        ensureGraph();
        await el.play();
      } catch {
        setIsPlaying(false);
      }
    } else {
      el.pause();
    }
  }, [ensureAudioElement, ensureGraph]);

  const seek = useCallback(
    async (timeInSeconds: number, autoPlayIfPaused = false) => {
      const el = ensureAudioElement();
      const maxDur = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : duration;
      const clamped = Math.max(0, Math.min(timeInSeconds, maxDur || timeInSeconds));
      el.currentTime = clamped;
      setCurrentTime(clamped);
      if (autoPlayIfPaused && el.paused) {
        try {
          ensureGraph();
          await el.play();
        } catch {
          // Ignore autoplay restriction
        }
      }
    },
    [duration, ensureAudioElement, ensureGraph]
  );

  const setVolume = useCallback(
    (nextVol: number) => {
      const clamped = Math.max(0, Math.min(1, nextVol));
      const el = ensureAudioElement();
      el.volume = clamped;
      if (clamped > 0 && el.muted) {
        el.muted = false;
        setIsMutedState(false);
      }
      setVolumeState(clamped);
    },
    [ensureAudioElement]
  );

  const toggleMute = useCallback(() => {
    const el = ensureAudioElement();
    const nextMuted = !el.muted;
    el.muted = nextMuted;
    setIsMutedState(nextMuted);
  }, [ensureAudioElement]);

  const getAnalyser = useCallback(() => graphRef.current?.analyser ?? null, []);

  return {
    isPlaying,
    isBuffering,
    currentTime,
    duration,
    volume,
    isMuted,
    audioError,
    togglePlay,
    seek,
    setVolume,
    toggleMute,
    getAnalyser,
  };
}
