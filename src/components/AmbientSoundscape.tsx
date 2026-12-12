import React, { useState, useEffect, useRef } from 'react';
import {
  Music, Volume2, VolumeX, Play, Pause, SkipForward, SkipBack, Shuffle,
  Headphones, BookOpen, Flame, Zap, Shield, Moon, Star, Guitar, Piano, Drum,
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

  // Initialize audio element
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

  const categoryColor = (cat: string) => {
    switch (cat) {
      case 'focus': return 'text-emerald-400 border-emerald-500/30';
      case 'gothic': return 'text-purple-400 border-purple-500/30';
      case 'lofi': return 'text-blue-400 border-blue-500/30';
      case 'energetic': return 'text-amber-400 border-amber-500/30';
      default: return 'text-purple-400';
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-40">
      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 rounded-full border px-4 py-3 text-xs font-bold shadow-2xl transition-all ${
          isPlaying
            ? 'border-amber-500 bg-gradient-to-r from-amber-950 to-orange-900 text-amber-100 shadow-amber-900/50 animate-pulse'
            : 'border-purple-800/60 bg-gradient-to-b from-[#1a102e] to-[#0f081a] text-purple-300 hover:text-white hover:shadow-purple-900/30'
        } backdrop-blur-md`}
      >
        <Headphones className={`w-5 h-5 ${isPlaying ? 'text-amber-300 animate-spin' : 'text-purple-400'}`} />
        <span>{isPlaying ? 'Music Playing 🎶' : 'Obsidian Soundboard 🎵'}</span>
      </button>

      {/* Expanded Control Panel */}
      {isOpen && (
        <div className="mt-3 w-80 sm:w-96 rounded-3xl border border-purple-900/60 bg-gradient-to-b from-[#1a102e] to-[#0f081a] p-5 shadow-2xl backdrop-blur-xl transition-all duration-300 animate-in fade-in slide-in-from-bottom-4">
          <div className="mb-4 flex items-center justify-between border-b border-purple-900/30 pb-2">
            <div className="flex items-center gap-2 text-purple-200">
              <Music className="w-5 h-5 text-purple-400 animate-pulse" />
              <h4 className="font-serif text-sm font-semibold tracking-wide">Obsidian Soundboard</h4>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-xs text-purple-400 hover:text-purple-200">
              ✕
            </button>
          </div>

          {/* Now Playing */}
          <div className="mb-4 rounded-2xl border border-purple-500/20 bg-black/40 p-4 shadow-lg shadow-purple-900/20 relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 pointer-events-none" />
            <div className="relative z-10 flex items-center gap-3">
              <img
                src={currentTrack.cover}
                alt={currentTrack.name}
                className="w-14 h-14 rounded-xl border border-purple-500/30 shadow-xl object-cover"
              />
              <div className="flex-1 min-w-0">
                <p className="text-purple-100 font-serif text-sm font-bold truncate">{currentTrack.name}</p>
                <p className="text-xs text-purple-400/70 truncate">{currentTrack.artist}</p>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${categoryColor(currentTrack.category)}`}>
                  {currentTrack.category}
                </span>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-4">
            <div className="flex justify-between text-[10px] text-purple-400/60 font-mono mb-1">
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
              className="w-full h-1 bg-purple-900/50 rounded-lg appearance-none cursor-pointer accent-purple-500"
            />
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between gap-3">
            <button
              onClick={playPrev}
              className="w-10 h-10 rounded-full border border-purple-500/30 bg-black/40 flex items-center justify-center text-purple-400 hover:bg-purple-900/30 hover:border-purple-500 transition-all"
            >
              <SkipBack className="w-5 h-5" />
            </button>

            <button
              onClick={playPause}
              className="w-14 h-14 rounded-full bg-gradient-to-r from-purple-600 to-amber-500 flex items-center justify-center text-white shadow-lg shadow-purple-500/30 hover:from-purple-500 hover:to-amber-400 active:scale-95 transition-all"
            >
              {isPlaying ? <Pause className="w-6 h-6 ml-0.5" /> : <Play className="w-6 h-6 ml-1" />}
            </button>

            <button
              onClick={playNext}
              className="w-10 h-10 rounded-full border border-purple-500/30 bg-black/40 flex items-center justify-center text-purple-400 hover:bg-purple-900/30 hover:border-purple-500 transition-all"
            >
              <SkipForward className="w-5 h-5" />
            </button>
          </div>

          {/* Volume + Shuffle */}
          <div className="mt-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              {volume === 0 ? <VolumeX className="w-4 h-4 text-purple-400" /> : <Volume2 className="w-4 h-4 text-purple-400" />}
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="w-24 h-1 bg-purple-900/50 rounded-lg appearance-none cursor-pointer accent-purple-500"
              />
            </div>

            <button
              onClick={() => setShuffle(!shuffle)}
              className={`w-10 h-10 rounded-full border border-purple-500/30 bg-black/40 flex items-center justify-center text-xs font-bold transition-all ${
                shuffle
                  ? 'border-amber-500 bg-amber-950/20 text-amber-400'
                  : 'text-purple-400 hover:text-purple-200 hover:bg-purple-900/30'
              }`}
            >
              <Shuffle className="w-4 h-4" />
            </button>
          </div>

          {/* Track List */}
          <div className="mt-4 max-h-40 overflow-y-auto pr-1 space-y-1">
            <p className="text-[10px] font-mono text-purple-400/70 uppercase tracking-wider mb-1">Playlist</p>
            {MUSIC_TRACKS.map((track, idx) => (
              <button
                key={track.id}
                onClick={() => setCurrentTrackIndex(idx)}
                className={`flex items-center gap-2 p-1.5 rounded-xl border text-xs transition-all ${
                  currentTrackIndex === idx
                    ? 'border-purple-500 bg-purple-500/20 text-purple-100 shadow-md'
                    : 'border-transparent text-purple-300/60 hover:border-purple-500/30 hover:bg-white/5'
                }`}
              >
                <img
                  src={track.cover}
                  alt={track.name}
                  className="w-6 h-6 rounded-lg object-cover border border-purple-900/30"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold truncate leading-tight">{track.name}</p>
                  <p className="text-[9px] text-purple-400/60 truncate">{track.artist}</p>
                </div>
                <span className={`text-[9px] font-mono ${
                  currentTrackIndex === idx ? 'text-amber-400' : 'text-purple-400/40'
                }`}>{track.category}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
