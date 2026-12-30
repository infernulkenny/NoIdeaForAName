import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Headphones, Play, Pause, Timer, SkipBack, SkipForward, X as XIcon } from 'lucide-react';
import { SquashToggle, ProgressActionButton } from './MotionPrimitives';

/**
 * SoundtrackBento
 *
 * Ambient reading soundtrack bento card with:
 * - Curated reading channel selector pills
 * - Live animated equalizer bars
 * - Integrated 25:00 focus reading timer with slashed-zero countdown
 * Wires to AmbientSoundscape / Web Audio synthesis.
 * Respects prefers-reduced-motion.
 */

const REDUCED = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const CHANNELS = [
  { id: 'rain', label: 'Midnight Rain', color: '#6852EB', icon: '🌧️' },
  { id: 'wind', label: 'Alpine Wind', color: '#2DD4BF', icon: '💨' },
  { id: 'hearth', label: 'Crackling Hearth', color: '#E04F8A', icon: '🔥' },
  { id: 'lofi', label: 'Lo-Fi Study', color: '#8B5CF6', icon: '🎧' },
];

interface SoundtrackBentoProps {
  mode: 'light' | 'dark';
  className?: string;
}

export const SoundtrackBento: React.FC<SoundtrackBentoProps> = ({
  mode,
  className = '',
}) => {
  const [activeChannel, setActiveChannel] = useState<string>('rain');
  const [playing, setPlaying] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [timerActive, setTimerActive] = useState(false);
  const [volume, setVolume] = useState(0.6);

  const audioRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const dataRef = useRef<Uint8Array | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const equalizerRef = useRef<HTMLDivElement>(null);
  const barRefs = useRef<Array<HTMLDivElement>>([]);

  const channel = CHANNELS.find((c) => c.id === activeChannel) || CHANNELS[0];

  // Init audio context
  useEffect(() => {
    if (REDUCED) return;
    try {
      const AudioContext = (window as unknown as { AudioContext?: typeof window.AudioContext; webkitAudioContext?: typeof window.AudioContext }).AudioContext ||
        (window as unknown as { AudioContext?: typeof window.AudioContext; webkitAudioContext?: typeof window.AudioContext }).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      const data = new Uint8Array(analyser.frequencyBinCount);

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(60, ctx.currentTime);
      gain.gain.setValueAtTime(0, ctx.currentTime);

      oscillator.connect(analyser);
      analyser.connect(gain);
      gain.connect(ctx.destination);

      oscillator.start();
      audioRef.current = ctx;
      oscillatorRef.current = oscillator;
      gainRef.current = gain;
      analyserRef.current = analyser;
      dataRef.current = data;

      // Create 12 equalizer bars
      if (equalizerRef.current) {
        for (let i = 0; i < 12; i++) {
          const bar = document.createElement('div');
          bar.className = 'equalizer-bar';
          equalizerRef.current.appendChild(bar);
          barRefs.current = [...barRefs.current, bar];
        }
      }
    } catch {
      // Audio not available
    }
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (timerRef.current) clearTimeout(timerRef.current);
      try { audioRef.current?.close(); } catch {}
    };
  }, []);

  // Play/pause audio
  const togglePlay = useCallback(() => {
    if (REDUCED) { setPlaying(!playing); return; }
    if (!audioRef.current) return;
    if (!playing) {
      audioRef.current.resume();
      gainRef.current?.gain.exponentialRampToValueAtTime(volume, audioRef.current.currentTime + 0.3);
      setPlaying(true);
      animateEqualizer();
    } else {
      gainRef.current?.gain.exponentialRampToValueAtTime(0.001, audioRef.current.currentTime + 0.3);
      setTimeout(() => setPlaying(false), 300);
    }
  }, [playing, volume]);

  // Channel switch
  const switchChannel = (id: string) => {
    setActiveChannel(id);
    if (REDUCED) return;
    // Retune oscillator
    const freqMap: Record<string, number> = { rain: 55, wind: 73, hearth: 110, lofi: 85 };
    oscillatorRef.current?.frequency.setValueAtTime(freqMap[id] || 60, audioRef.current?.currentTime || 0);
    setActiveChannel(id);
  };

  // Equalizer animation
  const animateEqualizer = useCallback(() => {
    if (!playing || REDUCED || !analyserRef.current || !dataRef.current) return;
    analyserRef.current.getByteFrequencyData(dataRef.current);
    const bars = barRefs.current;
    if (bars.length) {
      for (let i = 0; i < bars.length; i++) {
        const value = dataRef.current[i] || 0;
        const height = Math.max(4, (value / 256) * 40);
        bars[i].style.height = `${height}px`;
        bars[i].style.opacity = String(0.4 + (value / 256) * 0.6);
      }
    }
    rafRef.current = requestAnimationFrame(animateEqualizer);
  }, [playing]);

  // Timer
  useEffect(() => {
    if (!timerActive || timerSeconds <= 0) return;
    timerRef.current = setTimeout(() => {
      setTimerSeconds((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [timerActive, timerSeconds]);

  const mm = Math.floor(timerSeconds / 60);
  const ss = timerSeconds % 60;
  const timerDisplay = `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;

  const slashed = (n: number) => String(n).replace(/0/g, '0̸');

  const textColor = mode === 'dark' ? '#F8F9F4' : '#141318';
  const mutedColor = mode === 'dark' ? '#B2B0C2' : '#474552';
  const cardBg = mode === 'dark' ? '#111015' : '#FFFFFF';
  const borderColor = mode === 'dark' ? 'rgba(255,255,255,0.10)' : '#DCD8CC';

  return (
    <section className={`relative min-w-0 overflow-x-hidden ${className}`}>
      <div className="rounded-[28px] border p-6 min-w-0"
        style={{
          backgroundColor: cardBg,
          borderColor,
          color: textColor,
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Headphones className="w-5 h-5" style={{ color: channel.color }} aria-hidden="true" />
            <h3 className="font-display text-lg font-bold">{channel.label}</h3>
          </div>
          <button
            type="button"
            onClick={() => {}}
            className="text-[10px] font-medium text-[#E11D48] hover:underline whitespace-nowrap shrink-0"
          >
            Spotify
          </button>
        </div>

        {/* Channel pills */}
        <div className="flex gap-2 mb-6">
          {CHANNELS.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => switchChannel(ch.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors border ${activeChannel === ch.id
                ? `bg-[${ch.color}] text-white shadow-[0_0_16px_${ch.color}40]`
                : `border-[${ch.color}40] text-[${ch.color}] hover:bg-[${ch.color}10]`
              }`}
            >
              {ch.icon} {ch.label}
            </button>
          ))}
        </div>

        {/* Equalizer visualizer */}
        <div className="flex items-end justify-center gap-1 h-16 mb-6 min-w-0" ref={equalizerRef} aria-label="Audio equalizer" aria-live="polite">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
            <div
              key={i}
              className="equalizer-bar w-[4px] bg-[#6852EB] transition-all duration-100 rounded-t-sm"
              style={{
                background: `linear-gradient(to top, #6852EB, #2DD4BF)`,
                height: playing ? `${12 + (i % 5) * 6}px` : '4px',
                opacity: playing ? 1 : 0.3,
              }}
              aria-hidden="true"
            />
          ))}
        </div>

        {/* Playback controls */}
        <div className="flex items-center justify-between gap-3 mb-6">
          <button
            type="button"
            onClick={() => {}}
            className="p-2 rounded-full border text-xs shrink-0 whitespace-nowrap"
            style={{
              borderColor,
              color: mutedColor,
              backgroundColor: mode === 'dark' ? '#1A1821' : '#F5F4F0',
            }}
          >
            <SkipBack className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={togglePlay}
            className="p-2.5 rounded-full shrink-0 whitespace-nowrap shadow-lg"
            style={{
              backgroundColor: channel.color,
              color: '#FFFFFF',
              boxShadow: `0 0 20px ${channel.color}60`,
            }}
          >
            {playing ? (
              <Pause className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Play className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => {}}
            className="p-2 rounded-full border text-xs shrink-0 whitespace-nowrap"
            style={{
              borderColor,
              color: mutedColor,
              backgroundColor: mode === 'dark' ? '#1A1821' : '#F5F4F0',
            }}
          >
            <SkipForward className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Volume */}
        <div className="flex items-center gap-2 mb-6 min-w-0">
          <span className="text-[10px] font-medium" style={{ color: mutedColor }}>Volume</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="w-24 accent-[var(--accent-violet)] h-1 bg-[#333] rounded-lg appearance-none cursor-pointer"
            style={{
              accentColor: channel.color,
              backgroundColor: mode === 'dark' ? '#333' : '#DDD',
            }}
          />
        </div>

        {/* Focus Timer */}
        <div className="border-t border-[rgba(255,255,255,0.1)] pt-5" style={{ borderColor: mode === 'dark' ? 'rgba(255,255,255,0.1)' : '#DCD8CC' }}>
          <div className="flex items-center justify-between mb-3">
            <span className="font-display text-sm font-bold" style={{ color: textColor }}>Focus Timer</span>
            <span className="font-mono text-xs font-bold text-[#E11D48] numeric whitespace-nowrap">
              {slashed(mm)}:{slashed(ss)}
            </span>
          </div>
          <div className="w-full bg-[#1A1821] rounded-full h-1.5 overflow-hidden mb-3" style={{ backgroundColor: mode === 'dark' ? '#1A1821' : '#EBE8E0' }}>
            <div className="h-full bg-[#6852EB] rounded-full" style={{ width: `${((25 * 60 - timerSeconds) / (25 * 60)) * 100}%` }} />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTimerActive((prev) => !prev)}
              className="flex-1 py-2 rounded-full bg-[#6852EB] text-xs font-bold text-white hover:bg-[#5B46D4] transition-colors whitespace-nowrap shrink-0 shadow-[var(--shadow-violet)]"
            >
              {timerActive ? 'Pause' : 'Start'}
            </button>
            <button
              type="button"
              onClick={() => { setTimerActive(false); setTimerSeconds(25 * 60); }}
              className="px-3 py-2 rounded-full border text-xs font-medium transition-colors whitespace-nowrap shrink-0"
              style={{
                borderColor,
                color: mode === 'dark' ? '#F8F9F4' : '#141318',
                backgroundColor: mode === 'dark' ? '#1A1821' : '#FFFFFF',
              }}
            >
              Reset
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
