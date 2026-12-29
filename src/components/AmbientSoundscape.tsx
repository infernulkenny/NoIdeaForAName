import React, { useState, useEffect, useRef } from 'react';
import {
  Music, Volume2, VolumeX, Play, Pause, SkipForward, SkipBack, Shuffle,
  Headphones, BookOpen, X,
} from 'lucide-react';

// ─── Real Music Tracks (free royalty-free / public domain) ───────────────────
interface MusicTrack {
  id: string;
  name: string;
  artist: string;
  src: string;
  cover: string;
  category: 'focus' | 'gothic' | 'lofi' | 'energetic';
}

const MUSIC_TRACKS: MusicTrack[] = [
  {
    id: 'focus-1',
    name: 'Ancient Library',
    artist: 'Obsidian Collective',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    cover: 'https://images.unsplash.com/photo-1481627834876-78504f2a239f?w=200&h=200&fit=crop',
    category: 'focus',
  },
  {
    id: 'gothic-1',
    name: 'Midnight Cathedral',
    artist: 'Dark Academia',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    cover: 'https://images.unsplash.com/photo-1541963463532-d68292c34b19?w=200&h=200&fit=crop',
    category: 'gothic',
  },
  {
    id: 'lofi-1',
    name: 'Rainy Study Session',
    artist: 'Lo-fi Scholar',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    cover: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=200&h=200&fit=crop',
    category: 'lofi',
  },
  {
    id: 'energetic-1',
    name: 'Phonk Drive',
    artist: 'Shadow Beat',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    cover: 'https://images.unsplash.com/photo-1516362307201-7e9d852b2b64?w=200&h=200&fit=crop',
    category: 'energetic',
  },
  {
    id: 'focus-2',
    name: 'Candlelit Reading',
    artist: 'Quiet Hours',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    cover: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=200&h=200&fit=crop',
    category: 'focus',
  },
  {
    id: 'gothic-2',
    name: 'Haunted Archives',
    artist: 'Obsidian Athenaeum',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
    cover: 'https://images.unsplash.com/photo-1507842217170-22139f9650da?w=200&h=200&fit=crop',
    category: 'gothic',
  },
];

const CATEGORY_TINT: Record<string, { bg: string; border: string; text: string }> = {
  focus: { bg: 'var(--accent-primary-soft)', border: 'var(--border-hairline)', text: 'var(--accent-primary)' },
  gothic: { bg: 'var(--accent-secondary-soft)', border: 'var(--border-hairline)', text: 'var(--accent-secondary-strong)' },
  lofi: { bg: 'var(--accent-primary-soft)', border: 'var(--border-hairline)', text: 'var(--accent-primary)' },
  energetic: { bg: 'var(--accent-secondary-soft)', border: 'var(--border-hairline)', text: 'var(--accent-secondary-strong)' },
};

export const AmbientSoundscape: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [volume, setVolume] = useState<number>(0.5);
  const [shuffle, setShuffle] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timeRef = useRef<number | null>(null);

  const currentTrack = MUSIC_TRACKS[currentTrackIndex];

  useEffect(() => {
    audioRef.current = new Audio();
    audioRef.current.volume = volume;
    audioRef.current.preload = 'metadata';

    const handleTimeUpdate = () => {
      if (audioRef.current) {
        setCurrentTime(audioRef.current.currentTime);
        setDuration(audioRef.current.duration || 0);
      }
    };

    const handleEnded = () => {
      playNext();
    };

    audioRef.current.addEventListener('timeupdate', handleTimeUpdate);
    audioRef.current.addEventListener('ended', handleEnded);

    return () => {
      audioRef.current?.removeEventListener('timeupdate', handleTimeUpdate);
      audioRef.current?.removeEventListener('ended', handleEnded);
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (audioRef.current && currentTrack) {
      audioRef.current.src = currentTrack.src;
      audioRef.current.volume = volume;
      if (isPlaying) {
        audioRef.current.play().catch((e) => console.log('Autoplay blocked:', e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [currentTrackIndex, isPlaying, volume]);

  const playPause = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch((e) => console.log('Play blocked:', e));
      setIsPlaying(true);
    }
  };

  const playNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % MUSIC_TRACKS.length);
  };

  const playPrev = () => {
    setCurrentTrackIndex((prev) => (prev === 0 ? MUSIC_TRACKS.length - 1 : prev - 1));
  };

  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  useEffect(() => {
    timeRef.current = setInterval(() => {
      setCurrentTime((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timeRef.current!);
  }, [isPlaying]);

  const tint = CATEGORY_TINT[currentTrack.category];

  return (
    <div className="fixed bottom-26 right-6 z-[35]">
      {/* Floating Toggle Button — raised surface, docked above ThemeSwitcher */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`btn surface shadow-[var(--shadow-raised)] flex items-center gap-2 px-3 py-2 whitespace-nowrap transition-colors transition-transform transition-opacity ${isPlaying
          ? 'border-[var(--accent-secondary-strong)] bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary-strong)] animate-pulse'
          : ''
        }`}
        title={isPlaying ? 'Pause Soundboard' : 'Open Soundboard'}
        aria-pressed={isPlaying}
      >
        <Headphones className={`w-5 h-5 shrink-0 ${isPlaying ? 'text-[var(--accent-secondary-strong)] animate-pulse' : 'text-[var(--text-secondary)]'}`} aria-hidden="true" />
        <span className="text-[var(--text-meta-size)] font-medium whitespace-nowrap">
          {isPlaying ? 'Music Playing' : 'Obsidian Soundboard'}
        </span>
      </button>

      {/* Expanded Control Panel — floating surface */}
      {isOpen && (
        <div className="mt-3 w-[26rem] max-w-[92vw] surface shadow-[var(--shadow-floating)] rounded-[var(--radius-lg)] overflow-hidden">
          <div className="border-b border-[var(--border-hairline)] px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Music className="w-5 h-5 text-[var(--accent-primary)]" aria-hidden="true" />
              <h4 className="font-display text-title-sm text-[var(--text-primary)] leading-none">Obsidian Soundboard</h4>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded hover:bg-[var(--bg-recessed)] transition"
              aria-label="Close soundboard"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Now Playing */}
          <div className="border border-[var(--border-hairline)] bg-[var(--bg-recessed)] shadow-[var(--shadow-pressed)] rounded-[var(--radius-md)] p-4 relative overflow-hidden">
            <div className="flex items-center gap-3">
              <img
                src={currentTrack.cover}
                alt={currentTrack.name}
                className="w-14 h-14 rounded-[var(--radius-sm)] object-cover"
                loading="lazy"
              />
              <div className="flex-1 min-w-0">
                <p className="font-display text-title-sm text-[var(--text-primary)] truncate leading-none">{currentTrack.name}</p>
                <p className="font-ui text-meta text-[var(--text-secondary)] truncate">{currentTrack.artist}</p>
                <span
                  className="mt-1.5 inline-block px-2 py-0.5 rounded-[var(--radius-pill)] border text-[var(--text-meta-size)] font-medium whitespace-nowrap"
                  style={{
                    backgroundColor: tint.bg,
                    borderColor: tint.border,
                    color: tint.text,
                  }}
                >
                  {currentTrack.category}
                </span>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="px-4 py-3">
            <div className="flex justify-between text-[var(--text-meta-size)] font-mono text-[var(--text-muted)] mb-1">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
            <input
              type="range"
              min="0"
              max={duration || 100}
              value={currentTime}
              onChange={(e) => {
                if (audioRef.current) audioRef.current.currentTime = parseFloat(e.target.value);
              }}
              className="w-full h-1.5 bg-[var(--border-hairline)] rounded-full appearance-none cursor-pointer"
              style={{ accentColor: 'var(--accent-primary)' }}
            />
          </div>

          {/* Controls */}
          <div className="px-4 py-3 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={playPrev}
              className="w-10 h-10 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-primary)] transition-colors transition-transform transition-opacity shadow-[var(--shadow-raised)] hover:bg-[var(--bg-elevated)]"
            >
              <SkipBack className="w-5 h-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={playPause}
              className="w-14 h-14 rounded-full bg-[var(--accent-primary)] text-[var(--text-on-accent)] flex items-center justify-center shadow-[var(--shadow-raised)] hover:bg-[var(--accent-primary-hover)] active:scale-95 transition-colors transition-transform transition-opacity"
            >
              {isPlaying ? <Pause className="w-6 h-6 ml-0.5" aria-hidden="true" /> : <Play className="w-6 h-6 ml-1" aria-hidden="true" />}
            </button>

            <button
              type="button"
              onClick={playNext}
              className="w-10 h-10 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-primary)] transition-colors transition-transform transition-opacity shadow-[var(--shadow-raised)] hover:bg-[var(--bg-elevated)]"
            >
              <SkipForward className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Volume + Shuffle */}
          <div className="px-4 py-3 border-t border-[var(--border-hairline)] flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              {volume === 0 ? <VolumeX className="w-4 h-4 text-[var(--text-secondary)]" aria-hidden="true" /> : <Volume2 className="w-4 h-4 text-[var(--text-secondary)]" aria-hidden="true" />}
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="w-24 h-1.5 bg-[var(--border-hairline)] rounded-full appearance-none cursor-pointer"
                style={{ accentColor: 'var(--accent-primary)' }}
              />
            </div>

            <button
              type="button"
              onClick={() => setShuffle(!shuffle)}
              className={`w-10 h-10 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-secondary)] transition-colors transition-transform transition-opacity shadow-[var(--shadow-raised)] hover:bg-[var(--bg-elevated)] ${shuffle
                ? 'border-[var(--accent-primary)] text-[var(--accent-primary)] bg-[var(--accent-primary-soft)]'
                : ''
              }`}
              aria-pressed={shuffle}
            >
              <Shuffle className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Track List */}
          <div className="px-4 py-3 max-h-40 overflow-y-auto">
            <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)] uppercase tracking-wider mb-2">Playlist</p>
            <div className="space-y-1.5">
              {MUSIC_TRACKS.map((track, idx) => (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => setCurrentTrackIndex(idx)}
                  className={`flex items-center gap-2 p-2 rounded-[var(--radius-sm)] border text-sm font-medium transition-colors transition-transform transition-opacity ${
                    currentTrackIndex === idx
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] shadow-[var(--shadow-raised)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-recessed)] hover:border-[var(--border-hairline)]'
                  }`}
                >
                  <img
                    src={track.cover}
                    alt={track.name}
                    className="w-6 h-6 rounded-[var(--radius-sm)] object-cover"
                    loading="lazy"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-ui text-sm text-[var(--text-primary)] truncate leading-tight">{track.name}</p>
                    <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)] truncate">{track.artist}</p>
                  </div>
                  <span className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)]">
                    {track.category}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

