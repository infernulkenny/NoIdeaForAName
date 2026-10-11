import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Play, Pause, CloudRain, Flame, Clock, Wind, Music, Box, Zap, Radio, Shield } from 'lucide-react';

interface SoundPreset {
  id: string;
  name: string;
  icon: React.ElementType;
  description: string;
  category: 'Gothic' | 'Minecraft' | 'Phonk';
}

const PRESETS: SoundPreset[] = [
  { id: 'rain', name: 'Rain on Stained Glass', icon: CloudRain, description: 'Gentle patter of raindrops against cathedral windows', category: 'Gothic' },
  { id: 'fire', name: 'Gothic Hearth', icon: Flame, description: 'Crackling oak logs in a stone fireplace', category: 'Gothic' },
  { id: 'clock', name: 'Ticking Library Clock', icon: Clock, description: 'Rhythmic pendulum ticking in a quiet library', category: 'Gothic' },
  { id: 'wind', name: 'Midnight Wind', icon: Wind, description: 'Whispering nocturnal breeze through gothic arches', category: 'Gothic' },
  { id: 'minecraft_cave', name: 'Minecraft Cave Ambience ⛏️', icon: Box, description: 'Eerie echoey cave hums & pitch-shift chimes', category: 'Minecraft' },
  { id: 'minecraft_xp', name: 'Minecraft XP & Level Up 🌟', icon: Zap, description: 'Crystalline XP orb pickup chimes & level up fanfare', category: 'Minecraft' },
  { id: 'drift_phonk', name: 'Gothic Drift Phonk Beat 🏎️', icon: Radio, description: 'Heavy 808 sub-bass, metallic cowbells & dark 130 BPM rhythm', category: 'Phonk' },
  { id: 'shadow_phonk', name: 'Shadow Phonk (Dark Drive) 🕶️', icon: Shield, description: 'Aggressive sawtooth bassline drive & dark phonk atmosphere', category: 'Phonk' },
];

export const AmbientSoundscape: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activePreset, setActivePreset] = useState<string>('drift_phonk');
  const [volume, setVolume] = useState<number>(0.4);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const noiseSourceRef = useRef<AudioNode | null>(null);
  const timerRef = useRef<number | null>(null);

  const stopAudio = () => {
    if (noiseSourceRef.current) {
      try {
        (noiseSourceRef.current as any).stop?.();
        (noiseSourceRef.current as any).disconnect?.();
      } catch (e) {}
      noiseSourceRef.current = null;
    }
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const startAudio = (presetId: string, currentVol: number) => {
    stopAudio();

    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }

      const ctx = audioCtxRef.current;
      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(currentVol, ctx.currentTime);
      gainNode.connect(ctx.destination);
      gainNodeRef.current = gainNode;

      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = buffer.getChannelData(0);

      if (presetId === 'rain') {
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
          output[i] *= 0.11;
          b6 = white * 0.115926;
        }

        const whiteNoiseSource = ctx.createBufferSource();
        whiteNoiseSource.buffer = buffer;
        whiteNoiseSource.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1000, ctx.currentTime);

        whiteNoiseSource.connect(filter);
        filter.connect(gainNode);
        whiteNoiseSource.start();
        noiseSourceRef.current = whiteNoiseSource;

      } else if (presetId === 'fire') {
        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          output[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = output[i];
          output[i] *= 3.5;
        }

        const brownSource = ctx.createBufferSource();
        brownSource.buffer = buffer;
        brownSource.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(400, ctx.currentTime);

        brownSource.connect(filter);
        filter.connect(gainNode);
        brownSource.start();
        noiseSourceRef.current = brownSource;

      } else if (presetId === 'wind') {
        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          output[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = output[i];
          output[i] *= 2.5;
        }

        const noiseSource = ctx.createBufferSource();
        noiseSource.buffer = buffer;
        noiseSource.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(250, ctx.currentTime);

        noiseSource.connect(filter);
        filter.connect(gainNode);
        noiseSource.start();
        noiseSourceRef.current = noiseSource;

      } else if (presetId === 'clock') {
        let isTick = true;
        timerRef.current = window.setInterval(() => {
          if (!isPlaying && !audioCtxRef.current) return;
          try {
            const osc = ctx.createOscillator();
            const tickGain = ctx.createGain();
            osc.frequency.setValueAtTime(isTick ? 1200 : 800, ctx.currentTime);
            tickGain.gain.setValueAtTime(currentVol * 0.4, ctx.currentTime);
            tickGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

            osc.connect(tickGain);
            tickGain.connect(gainNode);

            osc.start();
            osc.stop(ctx.currentTime + 0.05);
            isTick = !isTick;
          } catch (e) {}
        }, 1000);

      } else if (presetId === 'minecraft_cave') {
        // Deep low drone + random cave stingers
        const osc = ctx.createOscillator();
        const subGain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(55, ctx.currentTime); // Low A

        subGain.gain.setValueAtTime(currentVol * 0.5, ctx.currentTime);
        osc.connect(subGain);
        subGain.connect(gainNode);
        osc.start();
        noiseSourceRef.current = osc;

        // Periodic eerie Minecraft cave pitch glides
        timerRef.current = window.setInterval(() => {
          try {
            const caveOsc = ctx.createOscillator();
            const caveGain = ctx.createGain();
            caveOsc.type = 'triangle';
            const baseFreq = 180 + Math.random() * 220;
            caveOsc.frequency.setValueAtTime(baseFreq, ctx.currentTime);
            caveOsc.frequency.exponentialRampToValueAtTime(baseFreq * 0.5, ctx.currentTime + 1.8);

            caveGain.gain.setValueAtTime(currentVol * 0.35, ctx.currentTime);
            caveGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.0);

            caveOsc.connect(caveGain);
            caveGain.connect(gainNode);

            caveOsc.start();
            caveOsc.stop(ctx.currentTime + 2.0);
          } catch (e) {}
        }, 4000);

      } else if (presetId === 'minecraft_xp') {
        // XP orb picking loop
        let orbPitchIndex = 0;
        const xpPitches = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98];

        timerRef.current = window.setInterval(() => {
          try {
            const orbOsc = ctx.createOscillator();
            const orbGain = ctx.createGain();
            orbOsc.type = 'sine';
            const freq = xpPitches[orbPitchIndex % xpPitches.length];
            orbOsc.frequency.setValueAtTime(freq, ctx.currentTime);

            orbGain.gain.setValueAtTime(currentVol * 0.5, ctx.currentTime);
            orbGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

            orbOsc.connect(orbGain);
            orbGain.connect(gainNode);

            orbOsc.start();
            orbOsc.stop(ctx.currentTime + 0.15);
            orbPitchIndex++;
          } catch (e) {}
        }, 220);

      } else if (presetId === 'drift_phonk') {
        // PHONK BEAT (808 Sub Kick + Cowbell Melody + Rhythm)
        let step = 0;
        const cowbellNotes = [587.33, 587.33, 783.99, 659.25, 587.33, 523.25, 587.33, 440.00];

        timerRef.current = window.setInterval(() => {
          try {
            const now = ctx.currentTime;

            // 1. Heavy 808 Kick on steps 0, 4, 8, 12
            if (step % 4 === 0) {
              const kickOsc = ctx.createOscillator();
              const kickGain = ctx.createGain();
              kickOsc.type = 'sine';
              kickOsc.frequency.setValueAtTime(140, now);
              kickOsc.frequency.exponentialRampToValueAtTime(35, now + 0.18);

              kickGain.gain.setValueAtTime(currentVol * 0.9, now);
              kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

              kickOsc.connect(kickGain);
              kickGain.connect(gainNode);
              kickOsc.start();
              kickOsc.stop(now + 0.25);
            }

            // 2. Phonk Metallic Cowbell Synth on steps
            const noteIndex = step % cowbellNotes.length;
            const cowbellFreq = cowbellNotes[noteIndex];

            const cbOsc1 = ctx.createOscillator();
            const cbOsc2 = ctx.createOscillator();
            const cbGain = ctx.createGain();

            cbOsc1.type = 'square';
            cbOsc2.type = 'sawtooth';

            cbOsc1.frequency.setValueAtTime(cowbellFreq, now);
            cbOsc2.frequency.setValueAtTime(cowbellFreq * 1.48, now); // Metallic interval

            cbGain.gain.setValueAtTime(currentVol * 0.35, now);
            cbGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

            const filter = ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(1600, now);

            cbOsc1.connect(filter);
            cbOsc2.connect(filter);
            filter.connect(cbGain);
            cbGain.connect(gainNode);

            cbOsc1.start(now);
            cbOsc2.start(now);
            cbOsc1.stop(now + 0.15);
            cbOsc2.stop(now + 0.15);

            step = (step + 1) % 16;
          } catch (e) {}
        }, 115); // ~130 BPM rhythm

      } else if (presetId === 'shadow_phonk') {
        // Dark Heavy Aggressive Phonk Bassline
        let step = 0;
        const bassNotes = [55, 55, 65.41, 55, 49, 55, 73.42, 55];

        timerRef.current = window.setInterval(() => {
          try {
            const now = ctx.currentTime;
            const noteFreq = bassNotes[step % bassNotes.length];

            const sawOsc = ctx.createOscillator();
            const bassGain = ctx.createGain();
            sawOsc.type = 'sawtooth';
            sawOsc.frequency.setValueAtTime(noteFreq, now);

            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(600, now);

            bassGain.gain.setValueAtTime(currentVol * 0.7, now);
            bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

            sawOsc.connect(filter);
            filter.connect(bassGain);
            bassGain.connect(gainNode);

            sawOsc.start(now);
            sawOsc.stop(now + 0.2);

            step = (step + 1) % 16;
          } catch (e) {}
        }, 120);
      }
    } catch (e) {
      console.error('Audio Context Error:', e);
    }
  };

  const togglePlay = () => {
    if (isPlaying) {
      stopAudio();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      startAudio(activePreset, volume);
    }
  };

  const handleSelectPreset = (id: string) => {
    setActivePreset(id);
    if (isPlaying) {
      startAudio(id, volume);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVol = parseFloat(e.target.value);
    setVolume(newVol);
    if (gainNodeRef.current && audioCtxRef.current) {
      gainNodeRef.current.gain.setValueAtTime(newVol, audioCtxRef.current.currentTime);
    }
  };

  useEffect(() => {
    return () => {
      stopAudio();
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
      }
    };
  }, []);

  return (
    <div className="fixed bottom-6 right-6 z-40">
      {/* Expanded Control Panel */}
      {isOpen && (
        <div className="mb-3 w-84 sm:w-96 rounded-2xl border border-purple-900/60 bg-[#12101b]/95 p-4 shadow-2xl backdrop-blur-xl transition-all duration-300 animate-in fade-in slide-in-from-bottom-4">
          <div className="mb-3 flex items-center justify-between border-b border-purple-900/30 pb-2">
            <div className="flex items-center gap-2 text-purple-200">
              <Music className="h-4 w-4 text-purple-400 animate-pulse" />
              <h4 className="font-serif text-sm font-semibold tracking-wide">Audio & Beat Synthesizer</h4>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-xs text-purple-400 hover:text-purple-200"
            >
              ✕
            </button>
          </div>

          <p className="mb-3 text-xs text-purple-300/70">
            Choose ambient gothic soundscapes, Minecraft cave & XP chimes, or heavy Phonk beats!
          </p>

          {/* Category Filter Tabs */}
          <div className="max-h-[30vh] overflow-y-auto space-y-3 pr-1">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold block mb-1.5">
                🏎️ PHONK MUSIC BEATS
              </span>
              <div className="grid grid-cols-1 gap-1.5">
                {PRESETS.filter(p => p.category === 'Phonk').map((preset) => {
                  const Icon = preset.icon;
                  const isActive = activePreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      onClick={() => handleSelectPreset(preset.id)}
                      className={`flex items-center justify-between p-2.5 rounded-xl border text-xs transition-all ${
                        isActive
                          ? 'border-amber-500 bg-amber-950/60 text-amber-100 shadow-md'
                          : 'border-purple-900/40 bg-purple-950/20 text-purple-300 hover:bg-purple-900/30'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-semibold">
                        <Icon className={`h-4 w-4 ${isActive ? 'text-amber-300' : 'text-amber-400'}`} />
                        <span>{preset.name}</span>
                      </div>
                      <span className="text-[10px] font-mono text-purple-400">{preset.description}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-bold block mb-1.5">
                ⛏️ MINECRAFT SOUNDS
              </span>
              <div className="grid grid-cols-1 gap-1.5">
                {PRESETS.filter(p => p.category === 'Minecraft').map((preset) => {
                  const Icon = preset.icon;
                  const isActive = activePreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      onClick={() => handleSelectPreset(preset.id)}
                      className={`flex items-center justify-between p-2.5 rounded-xl border text-xs transition-all ${
                        isActive
                          ? 'border-emerald-500 bg-emerald-950/60 text-emerald-100 shadow-md'
                          : 'border-purple-900/40 bg-purple-950/20 text-purple-300 hover:bg-purple-900/30'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-semibold">
                        <Icon className={`h-4 w-4 ${isActive ? 'text-emerald-300' : 'text-emerald-400'}`} />
                        <span>{preset.name}</span>
                      </div>
                      <span className="text-[10px] font-mono text-purple-400">{preset.description}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-purple-400 font-bold block mb-1.5">
                🕯️ GOTHIC AMBIENCE
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {PRESETS.filter(p => p.category === 'Gothic').map((preset) => {
                  const Icon = preset.icon;
                  const isActive = activePreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      onClick={() => handleSelectPreset(preset.id)}
                      className={`flex items-center gap-1.5 p-2 rounded-xl border text-xs transition-all ${
                        isActive
                          ? 'border-purple-500 bg-purple-950/60 text-purple-100 shadow-md'
                          : 'border-purple-900/40 bg-purple-950/20 text-purple-300 hover:bg-purple-900/30'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 text-purple-400" />
                      <span className="truncate">{preset.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Controls: Play/Pause & Volume */}
          <div className="flex items-center gap-3 pt-3 border-t border-purple-900/30">
            <button
              onClick={togglePlay}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-yellow-600 text-stone-950 shadow-lg hover:from-amber-400 hover:to-yellow-500 active:scale-95 transition-all font-bold"
            >
              {isPlaying ? <Pause className="h-4 w-4 fill-stone-950" /> : <Play className="h-4 w-4 ml-0.5 fill-stone-950" />}
            </button>

            <div className="flex flex-1 items-center gap-2">
              {volume === 0 ? (
                <VolumeX className="h-4 w-4 text-purple-400" />
              ) : (
                <Volume2 className="h-4 w-4 text-purple-400" />
              )}
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={handleVolumeChange}
                className="h-1.5 flex-1 cursor-pointer appearance-none rounded-lg bg-purple-950 accent-amber-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 rounded-full border px-4 py-3 text-xs font-semibold shadow-xl transition-all ${
          isPlaying
            ? 'border-amber-500 bg-amber-950/90 text-amber-100 shadow-amber-900/50 animate-pulse'
            : 'border-purple-800/60 bg-[#12101b]/90 text-purple-300 hover:bg-purple-900/40 hover:text-white'
        } backdrop-blur-md`}
      >
        <Music className={`h-4 w-4 ${isPlaying ? 'text-amber-300 animate-spin' : 'text-purple-400'}`} />
        <span>{isPlaying ? 'Audio / Phonk Playing 🎶' : 'Minecraft & Phonk Player 🎵'}</span>
      </button>
    </div>
  );
};
